package com.securevault.dto;

import java.time.LocalDateTime;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RecentCredentialResponse {

    private Long credentialId;

    private String title;

    private String username;

    private LocalDateTime createdAt;

    private String strength;
}