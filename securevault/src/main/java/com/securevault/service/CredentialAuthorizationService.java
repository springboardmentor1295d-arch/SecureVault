package com.securevault.service;

import com.securevault.entity.Credential;
import com.securevault.entity.CredentialShare;
import com.securevault.enums.Permission;
import com.securevault.exception.CredentialNotFoundException;
import com.securevault.repository.CredentialRepository;
import com.securevault.repository.CredentialShareRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class CredentialAuthorizationService {

    @Autowired
    private CredentialRepository credentialRepository;

    @Autowired
    private CredentialShareRepository credentialShareRepository;


    // =====================================================
    // CHECK VIEW ACCESS
    // =====================================================

    public void checkViewAccess(
            Integer credentialId,
            Integer userId) {

        // Credential does not exist → 404
        Credential credential = credentialRepository
                .findById(credentialId)
                .orElseThrow(() ->
                        new CredentialNotFoundException(
                                "Credential not found!"
                        ));

        // Deleted credential → 404
        if (credential.isDeleted()) {
            throw new CredentialNotFoundException(
                    "Credential not found!"
            );
        }

        // OWNER → Allow
        if (credential.getUser() != null &&
                credential.getUser()
                        .getUserId()
                        .equals(userId)) {

            return;
        }

        // =================================================
        // SHARED USER
        // =================================================

        CredentialShare share =
                credentialShareRepository
                        .findByCredential_CredentialIdAndSharedWithUser_UserIdAndActiveTrue(
                                credentialId,
                                userId
                        )
                        .orElseThrow(() ->
                                new AccessDeniedException(
                                        "Access denied!"
                                ));

        // =================================================
        // CHECK EXPIRY
        // =================================================

        if (share.getExpiresAt() != null &&
                !share.getExpiresAt()
                        .isAfter(LocalDateTime.now())) {

            throw new AccessDeniedException(
                    "Share has expired!"
            );
        }

        // =================================================
        // READ OR EDIT → CAN VIEW
        // =================================================

        if (share.getPermission() == Permission.READ ||
                share.getPermission() == Permission.EDIT) {

            return;
        }

        // No permission
        throw new AccessDeniedException(
                "Access denied!"
        );
    }


    // =====================================================
    // CHECK EDIT ACCESS
    // =====================================================

    public void checkEditAccess(
            Integer credentialId,
            Integer userId) {

        // Credential does not exist → 404
        Credential credential = credentialRepository
                .findById(credentialId)
                .orElseThrow(() ->
                        new CredentialNotFoundException(
                                "Credential not found!"
                        ));

        // Deleted credential → 404
        if (credential.isDeleted()) {
            throw new CredentialNotFoundException(
                    "Credential not found!"
            );
        }

        // =================================================
        // OWNER → Allow
        // =================================================

        if (credential.getUser() != null &&
                credential.getUser()
                        .getUserId()
                        .equals(userId)) {

            return;
        }

        // =================================================
        // SHARED USER
        // =================================================

        CredentialShare share =
                credentialShareRepository
                        .findByCredential_CredentialIdAndSharedWithUser_UserIdAndActiveTrue(
                                credentialId,
                                userId
                        )
                        .orElseThrow(() ->
                                new AccessDeniedException(
                                        "Access denied!"
                                ));

        // =================================================
        // CHECK EXPIRY
        // =================================================

        if (share.getExpiresAt() != null &&
                !share.getExpiresAt()
                        .isAfter(LocalDateTime.now())) {

            throw new AccessDeniedException(
                    "Share has expired!"
            );
        }

        // =================================================
        // ONLY EDIT PERMISSION CAN MODIFY
        // =================================================

       if (share.getPermission() != Permission.EDIT) {
    throw new AccessDeniedException(
            "EDIT permission required!"
    );
   }
}


    // =====================================================
    // CHECK DELETE ACCESS
    // =====================================================

    public void checkDeleteAccess(
            Integer credentialId,
            Integer userId) {

        // Credential does not exist → 404
        Credential credential = credentialRepository
                .findById(credentialId)
                .orElseThrow(() ->
                        new CredentialNotFoundException(
                                "Credential not found!"
                        ));

        // =================================================
        // ONLY OWNER CAN DELETE
        // =================================================

        if (credential.getUser() == null ||
                !credential.getUser()
                        .getUserId()
                        .equals(userId)) {

            throw new AccessDeniedException(
                    "Only credential owner can delete!"
            );
        }
    }
}