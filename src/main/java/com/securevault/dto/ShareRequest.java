package com.securevault.dto;

import com.securevault.entity.SharePermission;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public class ShareRequest {

    @NotNull
    private Long credentialId;

    @NotNull
    private Long sharedWithUserId;

    @NotNull
    private SharePermission permission;

    private LocalDateTime expiresAt;

    public Long getCredentialId() {
        return credentialId;
    }

    public void setCredentialId(Long credentialId) {
        this.credentialId = credentialId;
    }

    public Long getSharedWithUserId() {
        return sharedWithUserId;
    }

    public void setSharedWithUserId(Long sharedWithUserId) {
        this.sharedWithUserId = sharedWithUserId;
    }

    public SharePermission getPermission() {
        return permission;
    }

    public void setPermission(SharePermission permission) {
        this.permission = permission;
    }

    public LocalDateTime getExpiresAt() {
        return expiresAt;
    }

    public void setExpiresAt(LocalDateTime expiresAt) {
        this.expiresAt = expiresAt;
    }
}