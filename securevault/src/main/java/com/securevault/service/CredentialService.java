package com.securevault.service;

import com.securevault.dto.CreateCredentialRequest;
import com.securevault.dto.CredentialResponse;
import com.securevault.dto.UpdateCredentialRequest;
import com.securevault.entity.Credential;
import com.securevault.entity.PasswordHistory;
import com.securevault.entity.User;
import com.securevault.enums.Category;
import com.securevault.exception.CredentialNotFoundException;
import com.securevault.exception.PasswordReuseException;
import com.securevault.exception.UserNotFoundException;
import com.securevault.repository.AuditLogRepository;
import com.securevault.repository.CredentialRepository;
import com.securevault.repository.PasswordHistoryRepository;
import com.securevault.repository.UserRepository;
import com.securevault.specification.CredentialSpecification;
import com.securevault.util.AESUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class CredentialService {

    private static final Logger logger = LoggerFactory.getLogger(CredentialService.class);

    private final CredentialRepository credentialRepository;
    private final AESUtil aesUtil;
    private final UserRepository userRepository;
    private final CredentialAuthorizationService credentialAuthorizationService;
    private final AuditLogRepository auditLogRepository;
    private final PasswordHistoryRepository passwordHistoryRepository;
    private final CacheManager cacheManager;
    private final AsyncTaskService asyncTaskService;
    private final AuditLogService auditLogService;

    public CredentialService(
            CredentialRepository credentialRepository,
            AESUtil aesUtil,
            UserRepository userRepository,
            CredentialAuthorizationService credentialAuthorizationService,
            AuditLogRepository auditLogRepository,
            PasswordHistoryRepository passwordHistoryRepository,
            CacheManager cacheManager,
            AuditLogService auditLogService,
            AsyncTaskService asyncTaskService) {
        this.credentialRepository = credentialRepository;
        this.aesUtil = aesUtil;
        this.userRepository = userRepository;
        this.credentialAuthorizationService = credentialAuthorizationService;
        this.auditLogRepository = auditLogRepository;
        this.passwordHistoryRepository = passwordHistoryRepository;
        this.cacheManager = cacheManager;
        this.asyncTaskService = asyncTaskService;
        this.auditLogService = auditLogService;
    }

    @Transactional
    public String saveCredential(CreateCredentialRequest request, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UserNotFoundException("User not found!"));

        Credential credential = new Credential();
        credential.setTitle(request.getTitle());
        credential.setUsername(request.getUsername());

        String encryptedPassword = aesUtil.encrypt(request.getPassword());
        credential.setEncryptedPassword(encryptedPassword);

        credential.setWebsiteUrl(request.getWebsiteUrl());
        credential.setNotes(request.getNotes());
        credential.setCategory(request.getCategory() != null ? request.getCategory() : Category.OTHER);
        credential.setUser(user);
        credential.setCreatedAt(LocalDateTime.now());
        credential.setUpdatedAt(LocalDateTime.now());

        credentialRepository.save(credential);

        logger.info("Credential created. CredentialId={}, UserId={}",
                credential.getCredentialId(), user.getUserId());

        auditLogService.log(
                "CREATE",
                "Credential",
                credential.getCredentialId(),
                user.getEmail()
        );

        return "Credential Saved Successfully";
    }

    @Transactional(readOnly = true)
    @Cacheable(
            value = "credentialDetails",
            key = "#credentialId + '-' + #userId"
    )
    public CredentialResponse getCredential(Integer credentialId, Integer userId) {
        credentialAuthorizationService.checkViewAccess(credentialId, userId);

        Credential credential = credentialRepository.findById(credentialId)
                .orElseThrow(() -> new CredentialNotFoundException("Credential not found!"));

        if (credential.isDeleted()) {
            throw new CredentialNotFoundException("Credential not found!");
        }

        CredentialResponse response = new CredentialResponse();
        response.setId(credential.getCredentialId());
        response.setTitle(credential.getTitle());
        response.setUsername(credential.getUsername());

        String decryptedPassword = aesUtil.decrypt(credential.getEncryptedPassword());
        response.setPassword(decryptedPassword);

        response.setWebsiteUrl(credential.getWebsiteUrl());
        response.setNotes(credential.getNotes());
        response.setCategory(credential.getCategory() != null ? credential.getCategory() : Category.OTHER);

        logger.debug("Credential accessed. CredentialId={}, UserId={}", credentialId, userId);
        return response;
    }

    @CacheEvict(
            value = "credentialDetails",
            allEntries = true
    )
    @Transactional
    public String updateCredential(Integer credentialId, UpdateCredentialRequest request, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UserNotFoundException("User not found!"));

        credentialAuthorizationService.checkEditAccess(credentialId, user.getUserId());

        Credential credential = credentialRepository.findById(credentialId)
                .orElseThrow(() -> new CredentialNotFoundException("Credential not found!"));

        Category oldCategory = credential.getCategory();

        credential.setTitle(request.getTitle());
        credential.setUsername(request.getUsername());
        credential.setWebsiteUrl(request.getWebsiteUrl());
        credential.setNotes(request.getNotes());
        credential.setCategory(request.getCategory() != null ? request.getCategory() : Category.OTHER);

        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            List<PasswordHistory> historyList = passwordHistoryRepository
                    .findTop5ByCredentialOrderByVersionDesc(credential);

            for (PasswordHistory history : historyList) {
                String oldPassword = aesUtil.decrypt(history.getEncryptedPassword());
                if (oldPassword.equals(request.getPassword())) {
                    logger.warn("Password reuse detected. CredentialId={}, UserId={}", credentialId, user.getUserId());
                    throw new PasswordReuseException("You cannot reuse your last 5 passwords.");
                }
            }

            PasswordHistory passwordHistory = new PasswordHistory();
            passwordHistory.setCredential(credential);
            passwordHistory.setEncryptedPassword(credential.getEncryptedPassword());

            PasswordHistory latestVersion = passwordHistoryRepository
                    .findTopByCredentialOrderByVersionDesc(credential);

            int version = (latestVersion == null) ? 1 : latestVersion.getVersion() + 1;
            passwordHistory.setVersion(version);
            passwordHistory.setCreatedAt(LocalDateTime.now());

            passwordHistoryRepository.save(passwordHistory);

            credential.setEncryptedPassword(aesUtil.encrypt(request.getPassword()));
        }

        credential.setUpdatedAt(LocalDateTime.now());
        credentialRepository.save(credential);

        auditLogService.log(
                "UPDATE",
                "Credential",
                credential.getCredentialId(),
                user.getEmail()
        );

        if (oldCategory != null && cacheManager.getCache("credentialsByCategory") != null) {
            cacheManager.getCache("credentialsByCategory").evict(oldCategory.name());
        }

        if (request.getCategory() != null && cacheManager.getCache("credentialsByCategory") != null) {
            cacheManager.getCache("credentialsByCategory").evict(request.getCategory().name());
        }

        logger.info("Credential updated successfully. CredentialId={}, UserId={}", credentialId, user.getUserId());
        return "Credential updated successfully";
    }

    @CacheEvict(
            value = "credentialDetails",
            allEntries = true
    )
    @Transactional
    public String deleteCredential(Integer credentialId, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UserNotFoundException("User not found!"));

        credentialAuthorizationService.checkDeleteAccess(credentialId, user.getUserId());

        Credential credential = credentialRepository.findById(credentialId)
                .orElseThrow(() -> new CredentialNotFoundException("Credential not found!"));

        if (credential.isDeleted()) {
            throw new CredentialNotFoundException("Credential not found!");
        }

        credential.setDeleted(true);
        credential.setDeletedAt(LocalDateTime.now());
        credential.setUpdatedAt(LocalDateTime.now());

        credentialRepository.save(credential);

        auditLogService.log(
                "DELETE",
                "Credential",
                credential.getCredentialId(),
                user.getEmail()
        );

        logger.info("Credential moved to trash. CredentialId={}, UserId={}", credentialId, user.getUserId());
        return "Credential moved to trash successfully";
    }

    @Transactional(readOnly = true)
    public List<CredentialResponse> searchCredentials(String keyword) {
        List<Credential> credentials = credentialRepository
                .findByTitleContainingIgnoreCaseOrUsernameContainingIgnoreCaseOrWebsiteUrlContainingIgnoreCase(
                        keyword, keyword, keyword);

        List<CredentialResponse> responseList = new ArrayList<>();
        for (Credential credential : credentials) {
            if (!credential.isDeleted()) {
                CredentialResponse response = new CredentialResponse();
                response.setId(credential.getCredentialId());
                response.setTitle(credential.getTitle());
                response.setUsername(credential.getUsername());
                response.setPassword(aesUtil.decrypt(credential.getEncryptedPassword()));
                response.setWebsiteUrl(credential.getWebsiteUrl());
                response.setNotes(credential.getNotes());
                response.setCategory(credential.getCategory() != null ? credential.getCategory() : Category.OTHER);
                responseList.add(response);
            }
        }
        return responseList;
    }

    @Cacheable(
            value = "credentialsByCategory",
            key = "#category.name()"
    )
    @Transactional(readOnly = true)
    public List<CredentialResponse> getCredentialsByCategory(Category category) {
        logger.info("Fetching credentials from DB for category={}", category);

        List<Credential> credentials = credentialRepository.findByCategory(category);
        List<CredentialResponse> responseList = new ArrayList<>();

        for (Credential credential : credentials) {
            if (!credential.isDeleted()) {
                CredentialResponse response = new CredentialResponse();
                response.setId(credential.getCredentialId());
                response.setTitle(credential.getTitle());
                response.setUsername(credential.getUsername());
                response.setPassword(aesUtil.decrypt(credential.getEncryptedPassword()));
                response.setWebsiteUrl(credential.getWebsiteUrl());
                response.setNotes(credential.getNotes());
                response.setCategory(credential.getCategory() != null ? credential.getCategory() : Category.OTHER);
                responseList.add(response);
            }
        }
        return responseList;
    }

    @Transactional(readOnly = true)
    public List<CredentialResponse> getAllCredentials(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UserNotFoundException("User not found!"));

        List<Credential> credentials = credentialRepository.findByUserAndDeletedFalse(user);
        List<CredentialResponse> responseList = new ArrayList<>();

        for (Credential credential : credentials) {
            CredentialResponse response = new CredentialResponse();
            response.setId(credential.getCredentialId());
            response.setTitle(credential.getTitle());
            response.setUsername(credential.getUsername());
            response.setPassword(aesUtil.decrypt(credential.getEncryptedPassword()));
            response.setWebsiteUrl(credential.getWebsiteUrl());
            response.setNotes(credential.getNotes());
            response.setCategory(credential.getCategory() != null ? credential.getCategory() : Category.OTHER);

            responseList.add(response);
        }

        return responseList;
    }

    @Transactional(readOnly = true)
    public Page<CredentialResponse> getAllCredentials(
            int page,
            int size,
            String sortBy,
            String direction,
            Category category,
            String title,
            String username,
            String website) {

        Sort sort = direction.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);

        Specification<Credential> specification = CredentialSpecification.filterCredentials(
                category,
                title,
                username,
                website
        );

        Page<Credential> credentialPage = credentialRepository.findAll(specification, pageable);

        return credentialPage.map(credential -> {
            CredentialResponse response = new CredentialResponse();
            response.setId(credential.getCredentialId());
            response.setTitle(credential.getTitle());
            response.setUsername(credential.getUsername());
            response.setPassword(aesUtil.decrypt(credential.getEncryptedPassword()));
            response.setWebsiteUrl(credential.getWebsiteUrl());
            response.setNotes(credential.getNotes());
            response.setCategory(credential.getCategory() != null ? credential.getCategory() : Category.OTHER);
            return response;
        });
    }

    @Transactional(readOnly = true)
    public List<CredentialResponse> getTrash(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UserNotFoundException("User not found!"));

        List<Credential> credentials = credentialRepository.findByUserAndDeletedTrue(user);

        return credentials.stream()
                .map(credential -> {
                    CredentialResponse response = new CredentialResponse();
                    response.setId(credential.getCredentialId());
                    response.setTitle(credential.getTitle());
                    response.setUsername(credential.getUsername());
                    response.setWebsiteUrl(credential.getWebsiteUrl());
                    response.setNotes(credential.getNotes());
                    response.setCategory(credential.getCategory() != null ? credential.getCategory() : Category.OTHER);
                    return response;
                })
                .toList();
    }

    @Transactional
    public String restoreCredential(Integer credentialId, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UserNotFoundException("User not found!"));

        Credential credential = credentialRepository.findById(credentialId)
                .orElseThrow(() -> new CredentialNotFoundException("Credential not found!"));

        if (!credential.getUser().getUserId().equals(user.getUserId())) {
            throw new RuntimeException("Access Denied!");
        }

        credential.setDeleted(false);
        credential.setDeletedAt(null);
        credential.setUpdatedAt(LocalDateTime.now());

        credentialRepository.save(credential);

        logger.info("Credential restored. CredentialId={}, UserId={}", credentialId, user.getUserId());

        auditLogService.log(
                "RESTORE",
                "Credential",
                credential.getCredentialId(),
                user.getEmail()
        );

        return "Credential restored successfully";
    }

    @Transactional
    public String permanentlyDeleteCredential(Integer credentialId, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UserNotFoundException("User not found!"));

        Credential credential = credentialRepository.findById(credentialId)
                .orElseThrow(() -> new CredentialNotFoundException("Credential not found!"));

        if (!credential.getUser().getUserId().equals(user.getUserId())) {
            throw new RuntimeException("Access Denied!");
        }

        passwordHistoryRepository.deleteByCredential_CredentialId(credentialId);

        if (cacheManager.getCache("credentialDetails") != null) {
            cacheManager.getCache("credentialDetails").clear();
        }
        if (cacheManager.getCache("credentialsByCategory") != null) {
            cacheManager.getCache("credentialsByCategory").clear();
        }

        credentialRepository.delete(credential);

        logger.info("Credential permanently deleted. CredentialId={}, UserId={}", credentialId, user.getUserId());

        auditLogService.log(
                "PERMANENT_DELETE",
                "Credential",
                credentialId,
                user.getEmail()
        );

        return "Credential permanently deleted successfully";
    }

    @Transactional(readOnly = true)
    public CredentialResponse getCredentialByEmail(Integer credentialId, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UserNotFoundException("User not found!"));

        Credential credential = credentialRepository.findById(credentialId)
                .orElseThrow(() -> new CredentialNotFoundException("Credential not found!"));

        if (credential.isDeleted() || !credential.getUser().getUserId().equals(user.getUserId())) {
            throw new CredentialNotFoundException("Credential not found or access denied!");
        }

        CredentialResponse response = new CredentialResponse();
        response.setId(credential.getCredentialId());
        response.setTitle(credential.getTitle());
        response.setUsername(credential.getUsername());
        response.setPassword(aesUtil.decrypt(credential.getEncryptedPassword()));
        response.setWebsiteUrl(credential.getWebsiteUrl());
        response.setNotes(credential.getNotes());
        response.setCategory(credential.getCategory() != null ? credential.getCategory() : Category.OTHER);
        return response;
    }

    @Transactional
public boolean toggleFavorite(Integer credentialId, String userEmail) {
    User user = userRepository.findByEmail(userEmail)
            .orElseThrow(() -> new UserNotFoundException("User not found!"));

    Credential credential = credentialRepository.findById(credentialId)
            .orElseThrow(() -> new CredentialNotFoundException("Credential not found!"));

    if (!credential.getUser().getUserId().equals(user.getUserId())) {
        throw new RuntimeException("Access Denied!");
    }

    credential.setFavorite(!credential.isFavorite());
    credentialRepository.save(credential);

    auditLogService.log(
            credential.isFavorite() ? "MARK_FAVORITE" : "UNMARK_FAVORITE",
            "Credential",
            credential.getCredentialId(),
            user.getEmail()
    );

    return credential.isFavorite();
}
}

