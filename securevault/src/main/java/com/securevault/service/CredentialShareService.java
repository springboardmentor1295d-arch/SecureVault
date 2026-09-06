package com.securevault.service;

import com.securevault.dto.CreateShareRequest;
import com.securevault.dto.ShareResponse;
import com.securevault.dto.UpdateShareRequest;
import com.securevault.entity.Credential;
import com.securevault.entity.CredentialShare;
import com.securevault.entity.User;
import com.securevault.enums.Permission;
import com.securevault.exception.AccessDeniedException;
import com.securevault.exception.CredentialNotFoundException;
import com.securevault.exception.UserNotFoundException;
import com.securevault.repository.CredentialRepository;
import com.securevault.repository.CredentialShareRepository;
import com.securevault.repository.UserRepository;
import com.securevault.util.AESUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class CredentialShareService {

    private static final Logger logger = LoggerFactory.getLogger(CredentialShareService.class);

    private final CredentialShareRepository credentialShareRepository;
    private final CredentialRepository credentialRepository;
    private final UserRepository userRepository;
    private final AESUtil aesUtil;
    private final AuditLogService auditLogService;

    public CredentialShareService(
            CredentialShareRepository credentialShareRepository,
            CredentialRepository credentialRepository,
            UserRepository userRepository,
            AESUtil aesUtil,
            AuditLogService auditLogService) {
        this.credentialShareRepository = credentialShareRepository;
        this.credentialRepository = credentialRepository;
        this.userRepository = userRepository;
        this.aesUtil = aesUtil;
        this.auditLogService = auditLogService;
    }

    // ==========================================
    // 1. SHARE CREDENTIAL (BY EMAIL + UPSERT)
    // ==========================================
    @Transactional
    public String shareCredentialByEmail(CreateShareRequest request, String ownerEmail) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new UserNotFoundException("Owner user not found!"));

        if (ownerEmail.equalsIgnoreCase(request.getSharedWithEmail().trim())) {
            throw new IllegalArgumentException("You cannot share credential with yourself!");
        }

        User recipient = userRepository.findByEmail(request.getSharedWithEmail().trim())
                .orElseThrow(() -> new UserNotFoundException("Recipient user with email " + request.getSharedWithEmail() + " not found!"));

        Credential credential = credentialRepository.findById(request.getCredentialId())
                .orElseThrow(() -> new CredentialNotFoundException("Credential not found!"));

        if (credential.isDeleted()) {
            throw new IllegalArgumentException("Deleted credential cannot be shared!");
        }

        if (credential.getUser() == null || !credential.getUser().getUserId().equals(owner.getUserId())) {
            throw new AccessDeniedException("Only the credential owner can share this item!");
        }

        // Determine correct Permission (EDIT or READ)
        Permission targetPermission = Permission.READ;
        try {
            if (request.getPermissionType() != null) {
                targetPermission = (request.getPermissionType() instanceof Permission)
                        ? (Permission) request.getPermissionType()
                        : Permission.valueOf(request.getPermissionType().toString().toUpperCase());
            } else if (request.getPermissionType() != null) {
                targetPermission = (request.getPermissionType() instanceof Permission)
                        ? (Permission) request.getPermissionType()
                        : Permission.valueOf(request.getPermissionType().toString().toUpperCase());
            }
        } catch (Exception e) {
            targetPermission = Permission.READ;
        }

        // Upsert Logic: Prevent duplicate key constraint error
        Optional<CredentialShare> existingShareOpt = credentialShareRepository
                .findByCredential_CredentialIdAndSharedWithUser_UserIdAndActiveTrue(
                        credential.getCredentialId(),
                        recipient.getUserId()
                );

        CredentialShare share;
        if (existingShareOpt.isPresent()) {
            share = existingShareOpt.get();
            share.setPermission(targetPermission);
            share.setSharedAt(LocalDateTime.now());
            share.setActive(true);
        } else {
            share = new CredentialShare();
            share.setCredential(credential);
            share.setOwner(owner);
            share.setSharedWithUser(recipient);
            share.setPermission(targetPermission);
            share.setSharedAt(LocalDateTime.now());
            share.setActive(true);
        }

        credentialShareRepository.save(share);

        if (auditLogService != null) {
            auditLogService.log(
                    "SHARE",
                    "Credential",
                    credential.getCredentialId(),
                    owner.getEmail()
            );
        }

        logger.info("CredentialId={} shared with {} with permission {}", credential.getCredentialId(), recipient.getEmail(), targetPermission);
        return "Credential shared successfully with " + recipient.getEmail();
    }

    // ==========================================
    // 2. RECEIVED SHARES (SHARED WITH ME)
    // ==========================================
    @Transactional(readOnly = true)
    public List<ShareResponse> getReceivedSharesByEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UserNotFoundException("User not found!"));

        List<CredentialShare> shares = credentialShareRepository.findActiveReceivedSharesWithDetails(user.getUserId());
        List<ShareResponse> list = new ArrayList<>();

        for (CredentialShare cs : shares) {
            Credential cred = cs.getCredential();
            if (cred != null && !cred.isDeleted()) {
                ShareResponse res = new ShareResponse();
                res.setId(cs.getId());
                res.setCredentialId(cred.getCredentialId());
                res.setTitle(cred.getTitle());
                res.setUsername(cred.getUsername());

                String encPass = cred.getEncryptedPassword();
                if (encPass != null && !encPass.isBlank()) {
                    try {
                        String decrypted = aesUtil.decrypt(encPass);
                        res.setPassword(decrypted);
                    } catch (Exception ex) {
                        res.setPassword(encPass);
                    }
                } else {
                    res.setPassword("");
                }

                res.setWebsiteUrl(cred.getWebsiteUrl());
                res.setNotes(cred.getNotes());
                res.setSharedByEmail(cs.getOwner() != null ? cs.getOwner().getEmail() : "Unknown");
                res.setSharedWithEmail(cs.getSharedWithUser() != null ? cs.getSharedWithUser().getEmail() : email);
                res.setPermissionType(cs.getPermission() != null ? cs.getPermission().name() : "READ");
                res.setSharedAt(cs.getSharedAt());
                res.setActive(cs.isActive());

                list.add(res);
            }
        }
        return list;
    }

    // ==========================================
    // 3. SENT SHARES (SHARED BY ME)
    // ==========================================
    @Transactional(readOnly = true)
    public List<ShareResponse> getSentSharesByEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UserNotFoundException("User not found!"));

        List<CredentialShare> shares = credentialShareRepository.findActiveSentSharesWithDetails(user.getUserId());
        List<ShareResponse> list = new ArrayList<>();

        for (CredentialShare cs : shares) {
            Credential cred = cs.getCredential();
            ShareResponse res = new ShareResponse();
            res.setId(cs.getId());
            res.setCredentialId(cred != null ? cred.getCredentialId() : null);
            res.setTitle(cred != null ? cred.getTitle() : "N/A");
            res.setUsername(cred != null ? cred.getUsername() : "N/A");
            res.setSharedByEmail(cs.getOwner() != null ? cs.getOwner().getEmail() : "N/A");
            res.setSharedWithEmail(cs.getSharedWithUser() != null ? cs.getSharedWithUser().getEmail() : "N/A");
            res.setPermissionType(cs.getPermission() != null ? cs.getPermission().name() : "READ");
            res.setSharedAt(cs.getSharedAt());
            res.setActive(cs.isActive());

            list.add(res);
        }
        return list;
    }

    // ==========================================
    // 4. UPDATE PERMISSION
    // ==========================================
    @Transactional
    public String updatePermissionByEmail(Integer shareId, UpdateShareRequest request, String ownerEmail) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new UserNotFoundException("Owner not found!"));

        CredentialShare share = credentialShareRepository.findByIdAndActiveTrue(shareId)
                .orElseThrow(() -> new IllegalArgumentException("Active share record not found!"));

        if (!share.getOwner().getUserId().equals(owner.getUserId())) {
            throw new AccessDeniedException("Only credential owner can update sharing permission!");
        }

        if (request.getPermission() != null) {
            share.setPermission(request.getPermission());
        }
        credentialShareRepository.save(share);

        if (auditLogService != null) {
            auditLogService.log("PERMISSION_CHANGE", "CredentialShare", share.getId(), owner.getEmail());
        }

        return "Share permission updated successfully";
    }

    // ==========================================
    // 5. REVOKE SHARE
    // ==========================================
    @Transactional
    public String revokeShareByEmail(Integer shareId, String ownerEmail) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new UserNotFoundException("Owner not found!"));

        CredentialShare share = credentialShareRepository.findByIdAndActiveTrue(shareId)
                .orElseThrow(() -> new IllegalArgumentException("Active share record not found!"));

        if (!share.getOwner().getUserId().equals(owner.getUserId())) {
            throw new AccessDeniedException("Only credential owner can revoke sharing!");
        }

        share.setActive(false);
        credentialShareRepository.save(share);

        if (auditLogService != null) {
            auditLogService.log("REVOKE_SHARE", "CredentialShare", share.getId(), owner.getEmail());
        }

        return "Credential sharing revoked successfully";
    }
}