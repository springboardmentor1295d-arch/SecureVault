package com.securevault.dto;

public class SecuritySummary {

    private long totalLoginAttempts;
    private long successfulLogins;
    private long failedLogins;
    private long highRiskAttempts;
    private long mediumRiskAttempts;
    private long lowRiskAttempts;
    private long recentSecurityAlerts;

    public SecuritySummary(
            long totalLoginAttempts,
            long successfulLogins,
            long failedLogins,
            long highRiskAttempts,
            long mediumRiskAttempts,
            long lowRiskAttempts,
            long recentSecurityAlerts) {

        this.totalLoginAttempts = totalLoginAttempts;
        this.successfulLogins = successfulLogins;
        this.failedLogins = failedLogins;
        this.highRiskAttempts = highRiskAttempts;
        this.mediumRiskAttempts = mediumRiskAttempts;
        this.lowRiskAttempts = lowRiskAttempts;
        this.recentSecurityAlerts = recentSecurityAlerts;
    }

    public long getTotalLoginAttempts() {
        return totalLoginAttempts;
    }

    public long getSuccessfulLogins() {
        return successfulLogins;
    }

    public long getFailedLogins() {
        return failedLogins;
    }

    public long getHighRiskAttempts() {
        return highRiskAttempts;
    }

    public long getMediumRiskAttempts() {
        return mediumRiskAttempts;
    }

    public long getLowRiskAttempts() {
        return lowRiskAttempts;
    }

    public long getRecentSecurityAlerts() {
        return recentSecurityAlerts;
    }
}