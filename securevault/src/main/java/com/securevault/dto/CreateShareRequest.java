package com.securevault.dto;

import com.securevault.enums.Permission;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class CreateShareRequest {

    @NotNull(message = "Credential ID is required")
    private Integer credentialId;

    @NotBlank(message = "Recipient email is required")
    private String sharedWithEmail;

    private Permission permissionType = Permission.READ;

    public CreateShareRequest() {
    }

    public Integer getCredentialId() {
        return credentialId;
    }

    public void setCredentialId(Integer credentialId) {
        this.credentialId = credentialId;
    }

    public String getSharedWithEmail() {
        return sharedWithEmail;
    }

    public void setSharedWithEmail(String sharedWithEmail) {
        this.sharedWithEmail = sharedWithEmail;
    }

    public Permission getPermissionType() {
        return permissionType != null ? permissionType : Permission.READ;
    }

    public void setPermissionType(Permission permissionType) {
        this.permissionType = permissionType;
    }
}