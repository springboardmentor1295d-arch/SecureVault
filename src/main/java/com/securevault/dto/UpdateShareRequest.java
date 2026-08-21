package com.securevault.dto;

import com.securevault.entity.SharePermission;
import jakarta.validation.constraints.NotNull;

public class UpdateShareRequest {

    @NotNull
    private SharePermission permission;

    public SharePermission getPermission() {
        return permission;
    }

    public void setPermission(SharePermission permission) {
        this.permission = permission;
    }
}