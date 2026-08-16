package com.securevault.dto;

public class LoginActivityReport {

    private long totalLoginAttempts;
    private long successfulLogins;
    private long failedLogins;
    private double failedLoginRate;

    public LoginActivityReport(
            long totalLoginAttempts,
            long successfulLogins,
            long failedLogins,
            double failedLoginRate) {

        this.totalLoginAttempts = totalLoginAttempts;
        this.successfulLogins = successfulLogins;
        this.failedLogins = failedLogins;
        this.failedLoginRate = failedLoginRate;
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

    public double getFailedLoginRate() {
        return failedLoginRate;
    }
}