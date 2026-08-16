package com.securevault.service;

import com.securevault.repository.CredentialRepository;
import com.securevault.repository.CredentialShareRepository;
import com.securevault.repository.UserRepository;
import org.springframework.stereotype.Service;

import com.securevault.dto.ShareRequest;
import com.securevault.entity.Credential;
import com.securevault.entity.CredentialShare;
import com.securevault.entity.User;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import com.securevault.dto.SharedCredentialResponse;
import com.securevault.util.AESUtil;
import org.springframework.transaction.annotation.Transactional;
import com.securevault.dto.UpdateShareRequest;
import com.securevault.dto.ShareResponse;

import java.util.List;
import java.util.stream.Collectors;
import lombok.extern.slf4j.Slf4j;

import java.time.LocalDateTime;

@Slf4j
@Service
public class CredentialShareService {

    private final CredentialRepository credentialRepository;
    private final UserRepository userRepository;
    private final CredentialShareRepository credentialShareRepository;
    private final AuditLogService auditLogService;

    public CredentialShareService(
            CredentialRepository credentialRepository,
            UserRepository userRepository,
            CredentialShareRepository credentialShareRepository,
            AuditLogService auditLogService) {

        this.credentialRepository = credentialRepository;
        this.userRepository = userRepository;
        this.credentialShareRepository = credentialShareRepository;
        this.auditLogService = auditLogService;
    }

    public void shareCredential(
            ShareRequest request,
            String email) {

        User owner = getUserByEmail(email);

        Credential credential = credentialRepository
                .findById(request.getCredentialId())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Credential not found"));

        if (credential.getDeleted()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Deleted credential cannot be shared");
        }

        if (!credential.getUser().getId().equals(owner.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only owner can share credential");
        }

        User sharedUser = userRepository.findById(request.getSharedWithUserId())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Shared user not found"));

        if (owner.getId().equals(sharedUser.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "You cannot share a credential with yourself");
        }

        if (credentialShareRepository.existsByCredentialIdAndSharedWithUserIdAndActiveTrue(
                credential.getId(),
                sharedUser.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Credential is already shared with this user");
        }

        CredentialShare credentialShare = new CredentialShare();

        credentialShare.setCredential(credential);
        credentialShare.setOwner(owner);
        credentialShare.setSharedWithUser(sharedUser);
        credentialShare.setPermission(request.getPermission());
        credentialShare.setSharedAt(LocalDateTime.now());
        credentialShare.setExpiresAt(request.getExpiresAt());
        credentialShare.setActive(true);

        credentialShareRepository.save(credentialShare);

        auditLogService.saveAudit(
                "SHARE",
                "Credential",
                credential.getId(),
                email
        );

        log.info(
                "Credential shared successfully. Owner: {}, Shared With: {}, Credential Id: {}",
                owner.getEmail(),
                sharedUser.getEmail(),
                credential.getId()
        );

    }

    @Transactional(readOnly = true)
    public List<SharedCredentialResponse> getReceivedCredentials(String email) {

        User user = getUserByEmail(email);

        List<CredentialShare> shares =
                credentialShareRepository.findSharedCredentials(user.getId());

        return shares.stream()
                .filter(share -> !share.getCredential().getDeleted())
                .filter(share -> share.getExpiresAt() == null
                        || share.getExpiresAt().isAfter(LocalDateTime.now()))
                .map(share -> {

                    Credential credential = share.getCredential();

                    SharedCredentialResponse response =
                            new SharedCredentialResponse();

                    response.setCredentialId(credential.getId());
                    response.setTitle(credential.getTitle());
                    response.setUsername(credential.getUsername());
                    response.setPassword(AESUtil.decrypt(credential.getPassword()));
                    response.setWebsite(credential.getWebsite());
                    response.setPermission(share.getPermission());

                    return response;
                })
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ShareResponse> getSentShares(String email) {

        User owner = getUserByEmail(email);

        List<CredentialShare> shares =
                credentialShareRepository.findByOwnerIdAndActiveTrue(owner.getId());

        return shares.stream()
                .map(share -> {
                    ShareResponse response = new ShareResponse();

                    response.setId(share.getId());
                    response.setCredentialId(share.getCredential().getId());
                    response.setOwnerEmail(share.getOwner().getEmail());
                    response.setSharedWithEmail(
                            share.getSharedWithUser().getEmail()
                    );
                    response.setPermission(share.getPermission());
                    response.setSharedAt(share.getSharedAt());
                    response.setExpiresAt(share.getExpiresAt());
                    response.setActive(share.getActive());

                    return response;
                })
                .collect(Collectors.toList());
    }
    public void updatePermission(
            Long shareId,
            UpdateShareRequest request,
            String email) {

        User owner = getUserByEmail(email);

        CredentialShare share = credentialShareRepository
                .findByIdAndActiveTrue(shareId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Share not found"));

        if (!share.getOwner().getId().equals(owner.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only owner can update permission");
        }

        share.setPermission(request.getPermission());

        credentialShareRepository.save(share);

        auditLogService.saveAudit(
                "PERMISSION_CHANGE",
                "CredentialShare",
                shareId,
                email
        );

        log.info(
                "Share permission updated. Owner: {}, Share Id: {}",
                email,
                shareId
        );
    }

    public void revokeShare(
            Long shareId,
            String email) {

        User owner = getUserByEmail(email);

        CredentialShare share = credentialShareRepository
                .findByIdAndActiveTrue(shareId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Share not found"));

        if (!share.getOwner().getId().equals(owner.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only owner can revoke sharing");
        }

        share.setActive(false);

        credentialShareRepository.save(share);

        auditLogService.saveAudit(
                "REVOKE_SHARE",
                "CredentialShare",
                shareId,
                email
        );

        log.info(
                "Credential sharing revoked. Owner: {}, Share Id: {}",
                email,
                shareId
        );
    }

    private User getUserByEmail(String email) {

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.UNAUTHORIZED,
                                "User not found"));
    }


}