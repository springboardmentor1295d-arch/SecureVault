package com.securevault.dto;

import java.util.List;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class DashboardResponse {

    private long totalCredentials;

    private long strongPasswords;

    private long weakPasswords;

    private long mediumPasswords;

    private long recentlyAdded;

    private int securityScore;

    private List<RecentCredentialResponse> recentCredentials;
}