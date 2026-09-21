package com.securevault.dto;

import java.time.LocalDateTime;

import com.securevault.entity.Permission;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CredentialShareResponse {

    private Long shareId;

    private Long credentialId;

    private String credentialTitle;

    private Long sharedWithUserId;

    private String sharedWithName;

    private String sharedWithEmail;

    private Permission permission;

    private LocalDateTime sharedAt;

    private LocalDateTime expiresAt;

    private boolean active;
}