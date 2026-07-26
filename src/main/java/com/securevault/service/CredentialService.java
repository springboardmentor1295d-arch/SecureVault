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

import java.util.List;
import java.util.stream.Collectors;

@Service
public class CredentialService {

    private final CredentialRepository credentialRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;
    private final PasswordHistoryRepository passwordHistoryRepository;

    public CredentialService(
            CredentialRepository credentialRepository,
            UserRepository userRepository,
            AuditLogService auditLogService,
            PasswordHistoryRepository passwordHistoryRepository) {

        this.credentialRepository = credentialRepository;
        this.userRepository = userRepository;
        this.auditLogService = auditLogService;
        this.passwordHistoryRepository = passwordHistoryRepository;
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

        auditLogService.saveAudit(
                "CREATE",
                "Credential",
                savedCredential.getId(),
                email
        );

        return CredentialMapper.toResponse(savedCredential);
    }

    // Update Credential
    @Transactional
    public CredentialResponse updateCredential(
            Long credentialId,
            String email,
            CredentialRequest request) {

        User user = getUserByEmail(email);

        Credential credential = credentialRepository
                .findByIdAndUserIdAndDeletedFalse(credentialId, user.getId())
                .orElseThrow(() ->
                        new CredentialNotFoundException(
                                "Credential not found or access denied"));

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
        }

        Credential updatedCredential = credentialRepository.save(credential);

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
    public void deleteCredential(Long credentialId, String email) {

        User user = getUserByEmail(email);

        Credential credential = credentialRepository
                .findByIdAndUserIdAndDeletedFalse(credentialId, user.getId())
                .orElseThrow(() ->
                        new CredentialNotFoundException(
                                "Credential not found or access denied"));

        credential.setDeleted(true);
        credential.setDeletedAt(java.time.LocalDateTime.now());

        credentialRepository.save(credential);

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

        auditLogService.saveAudit(
                "PERMANENT_DELETE",
                "Credential",
                credentialId,
                email
        );
    }

    // Get Credential By ID
    public CredentialResponse getCredentialById(
            Long credentialId,
            String email) {

        User user = getUserByEmail(email);

        Credential credential = credentialRepository
                .findByIdAndUserIdAndDeletedFalse(credentialId, user.getId())
                .orElseThrow(() ->
                        new CredentialNotFoundException("Credential not found"));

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

    // Get User by Email
    private User getUserByEmail(String email) {

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found"));
    }
}