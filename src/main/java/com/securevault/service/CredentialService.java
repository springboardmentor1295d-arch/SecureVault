package com.securevault.service;

import com.securevault.dto.CredentialRequest;
import com.securevault.dto.CredentialResponse;
import com.securevault.entity.Category;
import com.securevault.entity.Credential;
import com.securevault.entity.User;
import com.securevault.exception.CredentialNotFoundException;
import com.securevault.repository.CredentialRepository;
import com.securevault.repository.UserRepository;
import com.securevault.util.AESUtil;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import com.securevault.mapper.CredentialMapper;
import org.springframework.transaction.annotation.Transactional;
import com.securevault.dto.PaginatedResponse;
import com.securevault.specification.CredentialSpecification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import com.securevault.entity.PasswordHistory;
import com.securevault.repository.PasswordHistoryRepository;
import com.securevault.exception.PasswordReuseException;
import com.securevault.entity.CredentialShare;
import com.securevault.entity.SharePermission;
import com.securevault.repository.CredentialShareRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Caching;


import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
public class CredentialService {

    private final CredentialRepository credentialRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;
    private final PasswordHistoryRepository passwordHistoryRepository;
    private final AsyncService asyncService;
    private final CredentialShareRepository credentialShareRepository;

    public CredentialService(
            CredentialRepository credentialRepository,
            UserRepository userRepository,
            AuditLogService auditLogService,
            PasswordHistoryRepository passwordHistoryRepository,
            AsyncService asyncService,
            CredentialShareRepository credentialShareRepository) {

        this.credentialRepository = credentialRepository;
        this.userRepository = userRepository;
        this.auditLogService = auditLogService;
        this.passwordHistoryRepository = passwordHistoryRepository;
        this.asyncService = asyncService;
        this.credentialShareRepository = credentialShareRepository;
    }

    // Create Credential
    @Transactional
    public CredentialResponse addCredential(
            CredentialRequest request,
            String email) {

        User user = getUserByEmail(email);

        Credential credential = new Credential();
        credential.setTitle(request.getTitle());
        credential.setUsername(request.getUsername());
        credential.setWebsite(request.getWebsite());
        credential.setCategory(request.getCategory());
        credential.setNotes(request.getNotes());
        credential.setUser(user);

        String encryptedPassword = AESUtil.encrypt(request.getPassword());
        credential.setPassword(encryptedPassword);

        Credential savedCredential = credentialRepository.save(credential);
        log.info(
                "Credential created. User: {}, Credential Id: {}",
                email,
                savedCredential.getId()
        );

        asyncService.sendEmail(user.getEmail());

        asyncService.logActivity("Credential Created");

        asyncService.recalculatePasswordStrength(savedCredential.getId());

        auditLogService.saveAudit(
                "CREATE",
                "Credential",
                savedCredential.getId(),
                email
        );

        return CredentialMapper.toResponse(savedCredential);
    }

    // Update Credential
    // Update Credential
    @Transactional
    @Caching(evict = {
            @CacheEvict(
                    value = "credentials",
                    key = "#credentialId + ':' + #email"
            ),
            @CacheEvict(
                    value = "categories",
                    key = "'all'"
            )
    })
    public CredentialResponse updateCredential(
            Long credentialId,
            String email,
            CredentialRequest request) {

        User user = getUserByEmail(email);

        Credential credential = credentialRepository
                .findById(credentialId)
                .orElseThrow(() ->
                        new CredentialNotFoundException("Credential not found"));

        if (credential.getDeleted()) {
            throw new CredentialNotFoundException("Credential not found");
        }

        if (!hasEditAccess(credential, user)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You do not have permission to edit this credential");
        }

        credential.setTitle(request.getTitle());
        credential.setUsername(request.getUsername());
        credential.setWebsite(request.getWebsite());
        credential.setCategory(request.getCategory());
        credential.setNotes(request.getNotes());

        String currentPassword = AESUtil.decrypt(credential.getPassword());

        if (!currentPassword.equals(request.getPassword())) {

            // Check last 5 passwords
            List<PasswordHistory> histories =
                    passwordHistoryRepository
                            .findTop5ByCredentialIdOrderByVersionDesc(credential.getId());

            for (PasswordHistory history : histories) {

                String oldHistoryPassword =
                        AESUtil.decrypt(history.getEncryptedPassword());

                if (oldHistoryPassword.equals(request.getPassword())) {
                    throw new PasswordReuseException(
                            "Password cannot be reused from the last 5 passwords.");
                }
            }

            // Save current password into history
            PasswordHistory passwordHistory = PasswordHistory.builder()
                    .credential(credential)
                    .encryptedPassword(credential.getPassword())
                    .version(credential.getPasswordVersion())
                    .build();

            passwordHistoryRepository.save(passwordHistory);

            // Save new password
            credential.setPassword(AESUtil.encrypt(request.getPassword()));

            // Increment version
            credential.setPasswordVersion(
                    credential.getPasswordVersion() + 1);

            // Log password change
            log.info(
                    "Password changed. User: {}, Credential Id: {}",
                    email,
                    credential.getId()
            );
        }

        Credential updatedCredential = credentialRepository.save(credential);

        // Log credential update
        log.info(
                "Credential updated. User: {}, Credential Id: {}",
                email,
                updatedCredential.getId()
        );

        asyncService.logActivity("Credential Updated");
        asyncService.recalculatePasswordStrength(updatedCredential.getId());
        asyncService.sendEmail(user.getEmail());

        auditLogService.saveAudit(
                "UPDATE",
                "Credential",
                updatedCredential.getId(),
                email
        );

        return CredentialMapper.toResponse(updatedCredential);
    }

    // Delete Credential
    @Transactional
    @CacheEvict(
            value = "credentials",
            key = "#credentialId + ':' + #email"
    )
    public void deleteCredential(Long credentialId, String email) {

        User user = getUserByEmail(email);

        Credential credential = credentialRepository
                .findById(credentialId)
                .orElseThrow(() ->
                        new CredentialNotFoundException("Credential not found"));

        if (credential.getDeleted()) {
            throw new CredentialNotFoundException("Credential not found");
        }

        if (!credential.getUser().getId().equals(user.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only owner can delete this credential");
        }
        credential.setDeleted(true);
        credential.setDeletedAt(java.time.LocalDateTime.now());

        credentialRepository.save(credential);

        log.info(
                "Credential soft deleted. User: {}, Credential Id: {}",
                email,
                credentialId
        );

        asyncService.logActivity("Credential Soft Deleted");
        asyncService.sendEmail(user.getEmail());

        auditLogService.saveAudit(
                "DELETE",
                "Credential",
                credentialId,
                email
        );
    }

    @Transactional
    public void permanentlyDeleteCredential(Long credentialId, String email) {

        User user = getUserByEmail(email);

        Credential credential = credentialRepository
                .findByIdAndUserIdAndDeletedTrue(credentialId, user.getId())
                .orElseThrow(() ->
                        new CredentialNotFoundException(
                                "Deleted credential not found"));

        credentialRepository.delete(credential);

        log.info(
                "Credential permanently deleted. User: {}, Credential Id: {}",
                email,
                credentialId
        );

        asyncService.logActivity("Credential Deleted");
        asyncService.sendEmail(user.getEmail());

        auditLogService.saveAudit(
                "PERMANENT_DELETE",
                "Credential",
                credentialId,
                email
        );
    }

    // Get Credential By ID
    @Cacheable(value = "credentials", key = "#credentialId + ':' + #email")
    public CredentialResponse getCredentialById(
            Long credentialId,
            String email) {

        User user = getUserByEmail(email);

        Credential credential = credentialRepository
                .findById(credentialId)
                .orElseThrow(() ->
                        new CredentialNotFoundException("Credential not found"));

        if (credential.getDeleted()) {
            throw new CredentialNotFoundException("Credential not found");
        }

        if (!hasReadAccess(credential, user)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You do not have permission to view this credential");
        }

        return CredentialMapper.toResponse(credential);
    }

    // Get All Credentials
    public List<CredentialResponse> getAllCredentials(String email) {

        User user = getUserByEmail(email);

        return credentialRepository.findByUserIdAndDeletedFalse(user.getId())
                .stream()
                .map(CredentialMapper::toResponse)
                .collect(Collectors.toList());
    }

    public PaginatedResponse<CredentialResponse> getCredentials(
            String email,
            int page,
            int size,
            String sortBy,
            String direction,
            Category category,
            String title,
            String username,
            String website
    ) {

        User user = getUserByEmail(email);

        Sort sort = direction.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);

        Page<Credential> credentialPage =
                credentialRepository.findAll(
                        CredentialSpecification.filterCredentials(
                                user.getId(),
                                category,
                                title,
                                username,
                                website
                        ),
                        pageable
                );

        List<CredentialResponse> response =
                credentialPage.getContent()
                        .stream()
                        .map(CredentialMapper::toResponse)
                        .toList();

        return new PaginatedResponse<>(
                credentialPage.getTotalElements(),
                credentialPage.getTotalPages(),
                credentialPage.getNumber(),
                credentialPage.getSize(),
                response
        );
    }

    // Search Credentials
    public List<CredentialResponse> searchCredentials(
            String email,
            String keyword) {

        User user = getUserByEmail(email);

        return credentialRepository.searchCredential(user.getId(), keyword)
                .stream()
                .map(CredentialMapper::toResponse)
                .collect(Collectors.toList());
    }

    // Filter By Category
    public List<CredentialResponse> getByCategory(
            String email,
            Category category) {

        User user = getUserByEmail(email);

        return credentialRepository.findByUserIdAndCategory(user.getId(), category)
                .stream()
                .map(CredentialMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public void restoreCredential(Long credentialId, String email) {

        User user = getUserByEmail(email);

        Credential credential = credentialRepository
                .findByIdAndUserIdAndDeletedTrue(credentialId, user.getId())
                .orElseThrow(() ->
                        new CredentialNotFoundException(
                                "Deleted credential not found"));

        credential.setDeleted(false);
        credential.setDeletedAt(null);

        credentialRepository.save(credential);

        log.info(
                "Credential restored. User: {}, Credential Id: {}",
                email,
                credentialId
        );

        asyncService.logActivity("Credential Restored");

        auditLogService.saveAudit(
                "RESTORE",
                "Credential",
                credentialId,
                email
        );
    }

    public List<CredentialResponse> getDeletedCredentials(String email) {

        User user = getUserByEmail(email);

        List<Credential> credentials =
                credentialRepository.findByUserIdAndDeletedTrue(user.getId());

        return credentials.stream()
                .map(CredentialMapper::toResponse)
                .toList();
    }

    private boolean hasReadAccess(Credential credential, User user) {

        if (credential.getUser().getId().equals(user.getId())) {
            return true;
        }

        return credentialShareRepository
                .findByCredentialIdAndSharedWithUserIdAndActiveTrue(
                        credential.getId(),
                        user.getId())
                .filter(share -> share.getExpiresAt() == null
                        || share.getExpiresAt().isAfter(java.time.LocalDateTime.now()))
                .isPresent();
    }

    private boolean hasEditAccess(Credential credential, User user) {

        if (credential.getUser().getId().equals(user.getId())) {
            return true;
        }

        return credentialShareRepository
                .findByCredentialIdAndSharedWithUserIdAndActiveTrue(
                        credential.getId(),
                        user.getId())
                .filter(share -> share.getPermission() == SharePermission.EDIT)
                .filter(share -> share.getExpiresAt() == null
                        || share.getExpiresAt().isAfter(java.time.LocalDateTime.now()))
                .isPresent();
    }

    // Get User by Email
    private User getUserByEmail(String email) {

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found"));
    }

    // Get Credential Categories
    @Cacheable(value = "categories", key = "'all'")
    public List<Category> getCategories() {

        log.info("Fetching credential categories");

        return List.of(Category.values());
    }
}