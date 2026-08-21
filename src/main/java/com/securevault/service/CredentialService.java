package com.securevault.service;

import com.securevault.dto.CredentialRequest;
import com.securevault.dto.CredentialResponse;
import com.securevault.dto.PaginatedResponse;
import com.securevault.entity.Category;
import com.securevault.entity.Credential;
import com.securevault.entity.PasswordHistory;
import com.securevault.entity.SharePermission;
import com.securevault.entity.User;
import com.securevault.exception.CredentialNotFoundException;
import com.securevault.exception.PasswordReuseException;
import com.securevault.mapper.CredentialMapper;
import com.securevault.repository.CredentialRepository;
import com.securevault.repository.CredentialShareRepository;
import com.securevault.repository.PasswordHistoryRepository;
import com.securevault.repository.UserRepository;
import com.securevault.specification.CredentialSpecification;
import com.securevault.util.AESUtil;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class CredentialService {

    private static final Logger log =
            LoggerFactory.getLogger(CredentialService.class);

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
        credential.setPassword(
                AESUtil.encrypt(request.getPassword())
        );

        Credential savedCredential =
                credentialRepository.save(credential);

        asyncService.sendEmail(user.getEmail());
        asyncService.logActivity("Credential Created");
        asyncService.recalculatePasswordStrength(
                savedCredential.getId()
        );

        auditLogService.saveAudit(
                "CREATE",
                "Credential",
                savedCredential.getId(),
                email
        );

        return CredentialMapper.toResponse(savedCredential);
    }

    @Transactional
    public CredentialResponse updateCredential(
            Long credentialId,
            String email,
            CredentialRequest request) {

        User user = getUserByEmail(email);

        Credential credential = credentialRepository
                .findById(credentialId)
                .orElseThrow(() ->
                        new CredentialNotFoundException(
                                "Credential not found"
                        ));

        if (Boolean.TRUE.equals(credential.getDeleted())) {
            throw new CredentialNotFoundException(
                    "Credential not found"
            );
        }

        if (!hasEditAccess(credential, user)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You do not have permission to edit this credential"
            );
        }

        credential.setTitle(request.getTitle());
        credential.setUsername(request.getUsername());
        credential.setWebsite(request.getWebsite());
        credential.setCategory(request.getCategory());
        credential.setNotes(request.getNotes());

        String currentPassword =
                AESUtil.decrypt(credential.getPassword());

        if (!currentPassword.equals(request.getPassword())) {

            List<PasswordHistory> histories =
                    passwordHistoryRepository
                            .findTop5ByCredentialIdOrderByVersionDesc(
                                    credential.getId()
                            );

            for (PasswordHistory history : histories) {

                String oldPassword =
                        AESUtil.decrypt(
                                history.getEncryptedPassword()
                        );

                if (oldPassword.equals(
                        request.getPassword())) {

                    throw new PasswordReuseException(
                            "Password cannot be reused from the last 5 passwords."
                    );
                }
            }

            PasswordHistory passwordHistory =
                    PasswordHistory.builder()
                            .credential(credential)
                            .encryptedPassword(
                                    credential.getPassword()
                            )
                            .version(
                                    credential.getPasswordVersion()
                            )
                            .build();

            passwordHistoryRepository.save(passwordHistory);

            credential.setPassword(
                    AESUtil.encrypt(request.getPassword())
            );

            credential.setPasswordVersion(
                    credential.getPasswordVersion() + 1
            );
        }

        Credential updatedCredential =
                credentialRepository.save(credential);

        asyncService.logActivity("Credential Updated");
        asyncService.recalculatePasswordStrength(
                updatedCredential.getId()
        );
        asyncService.sendEmail(user.getEmail());

        auditLogService.saveAudit(
                "UPDATE",
                "Credential",
                updatedCredential.getId(),
                email
        );

        return CredentialMapper.toResponse(updatedCredential);
    }

    // =========================================================
    // FAVORITE TOGGLE
    // =========================================================

    @Transactional
    @CacheEvict(
            value = "credentials",
            key = "#credentialId + ':' + #email"
    )
    public CredentialResponse toggleFavorite(
            Long credentialId,
            String email) {

        User user = getUserByEmail(email);

        Credential credential = credentialRepository
                .findById(credentialId)
                .orElseThrow(() ->
                        new CredentialNotFoundException(
                                "Credential not found"
                        ));

        if (Boolean.TRUE.equals(credential.getDeleted())) {
            throw new CredentialNotFoundException(
                    "Credential not found"
            );
        }

        if (!credential.getUser().getId().equals(user.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only the credential owner can change favorite status"
            );
        }

        boolean favorite =
                !Boolean.TRUE.equals(
                        credential.getFavorite()
                );

        credential.setFavorite(favorite);

        Credential saved =
                credentialRepository.save(credential);

        log.info(
                "Favorite status changed. Credential: {}, User: {}, Favorite: {}",
                credentialId,
                email,
                favorite
        );

        auditLogService.saveAudit(
                favorite ? "FAVORITE" : "UNFAVORITE",
                "Credential",
                credentialId,
                email
        );

        return CredentialMapper.toResponse(saved);
    }

    @Transactional
    public void deleteCredential(
            Long credentialId,
            String email) {

        User user = getUserByEmail(email);

        Credential credential = credentialRepository
                .findById(credentialId)
                .orElseThrow(() ->
                        new CredentialNotFoundException(
                                "Credential not found"
                        ));

        if (Boolean.TRUE.equals(credential.getDeleted())) {
            throw new CredentialNotFoundException(
                    "Credential not found"
            );
        }

        if (!credential.getUser().getId().equals(user.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only owner can delete this credential"
            );
        }

        credential.setDeleted(true);
        credential.setDeletedAt(LocalDateTime.now());

        credentialRepository.save(credential);

        asyncService.logActivity(
                "Credential Soft Deleted"
        );

        asyncService.sendEmail(user.getEmail());

        auditLogService.saveAudit(
                "DELETE",
                "Credential",
                credentialId,
                email
        );
    }

    @Transactional
    public void permanentlyDeleteCredential(
            Long credentialId,
            String email) {

        User user = getUserByEmail(email);

        Credential credential =
                credentialRepository
                        .findByIdAndUserIdAndDeletedTrue(
                                credentialId,
                                user.getId()
                        )
                        .orElseThrow(() ->
                                new CredentialNotFoundException(
                                        "Deleted credential not found"
                                ));

        credentialShareRepository.deleteByCredentialId(
                credentialId
        );

        credentialRepository.delete(credential);

        asyncService.logActivity(
                "Credential Deleted"
        );

        asyncService.sendEmail(user.getEmail());

        auditLogService.saveAudit(
                "PERMANENT_DELETE",
                "Credential",
                credentialId,
                email
        );
    }

    @Cacheable(
            value = "credentials",
            key = "#credentialId + ':' + #email"
    )
    public CredentialResponse getCredentialById(
            Long credentialId,
            String email) {

        User user = getUserByEmail(email);

        Credential credential =
                credentialRepository
                        .findById(credentialId)
                        .orElseThrow(() ->
                                new CredentialNotFoundException(
                                        "Credential not found"
                                ));

        if (Boolean.TRUE.equals(credential.getDeleted())) {
            throw new CredentialNotFoundException(
                    "Credential not found"
            );
        }

        if (!hasReadAccess(credential, user)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You do not have permission to view this credential"
            );
        }

        return CredentialMapper.toResponse(credential);
    }

    public List<CredentialResponse> getAllCredentials(
            String email) {

        User user = getUserByEmail(email);

        return credentialRepository
                .findByUserIdAndDeletedFalse(user.getId())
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
            String website) {

        User user = getUserByEmail(email);

        Sort sort =
                direction.equalsIgnoreCase("desc")
                        ? Sort.by(sortBy).descending()
                        : Sort.by(sortBy).ascending();

        Pageable pageable =
                PageRequest.of(page, size, sort);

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

    public List<CredentialResponse> searchCredentials(
            String email,
            String keyword) {

        User user = getUserByEmail(email);

        return credentialRepository
                .searchCredential(
                        user.getId(),
                        keyword
                )
                .stream()
                .map(CredentialMapper::toResponse)
                .collect(Collectors.toList());
    }

    public List<CredentialResponse> getByCategory(
            String email,
            Category category) {

        User user = getUserByEmail(email);

        return credentialRepository
                .findByUserIdAndCategory(
                        user.getId(),
                        category
                )
                .stream()
                .map(CredentialMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public void restoreCredential(
            Long credentialId,
            String email) {

        User user = getUserByEmail(email);

        Credential credential =
                credentialRepository
                        .findByIdAndUserIdAndDeletedTrue(
                                credentialId,
                                user.getId()
                        )
                        .orElseThrow(() ->
                                new CredentialNotFoundException(
                                        "Deleted credential not found"
                                ));

        credential.setDeleted(false);
        credential.setDeletedAt(null);

        credentialRepository.save(credential);

        asyncService.logActivity(
                "Credential Restored"
        );

        auditLogService.saveAudit(
                "RESTORE",
                "Credential",
                credentialId,
                email
        );
    }

    public List<CredentialResponse> getDeletedCredentials(
            String email) {

        User user = getUserByEmail(email);

        return credentialRepository
                .findByUserIdAndDeletedTrue(user.getId())
                .stream()
                .map(CredentialMapper::toResponse)
                .toList();
    }

    private boolean hasReadAccess(
            Credential credential,
            User user) {

        if (credential.getUser().getId().equals(user.getId())) {
            return true;
        }

        return credentialShareRepository
                .findByCredentialIdAndSharedWithUserIdAndActiveTrue(
                        credential.getId(),
                        user.getId()
                )
                .filter(share ->
                        share.getExpiresAt() == null
                                || share.getExpiresAt()
                                .isAfter(LocalDateTime.now())
                )
                .isPresent();
    }

    private boolean hasEditAccess(
            Credential credential,
            User user) {

        if (credential.getUser().getId().equals(user.getId())) {
            return true;
        }

        return credentialShareRepository
                .findByCredentialIdAndSharedWithUserIdAndActiveTrue(
                        credential.getId(),
                        user.getId()
                )
                .filter(share ->
                        share.getPermission() == SharePermission.EDIT
                )
                .filter(share ->
                        share.getExpiresAt() == null
                                || share.getExpiresAt()
                                .isAfter(LocalDateTime.now())
                )
                .isPresent();
    }

    private User getUserByEmail(String email) {

        return userRepository
                .findByEmail(email)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.UNAUTHORIZED,
                                "User not found"
                        )
                );
    }

    @Cacheable(
            value = "categories",
            key = "'all'"
    )
    public List<Category> getCategories() {

        return List.of(Category.values());
    }
}