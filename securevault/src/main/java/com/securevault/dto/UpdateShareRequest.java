package com.securevault.dto;

import com.securevault.enums.Permission;
import jakarta.validation.constraints.NotNull;

public class UpdateShareRequest {

    @NotNull
    private Permission permission;

    public UpdateShareRequest() {
    }

    public Permission getPermission() {
        return permission;
    }

    public void setPermission(Permission permission) {
        this.permission = permission;
    }
}