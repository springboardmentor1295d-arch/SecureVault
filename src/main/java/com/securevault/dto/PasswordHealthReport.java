package com.securevault.dto;

public class PasswordHealthReport {

    private long totalCredentials;
    private long strongPasswordCount;
    private long mediumPasswordCount;
    private long weakPasswordCount;

    public PasswordHealthReport(
            long totalCredentials,
            long strongPasswordCount,
            long mediumPasswordCount,
            long weakPasswordCount) {

        this.totalCredentials = totalCredentials;
        this.strongPasswordCount = strongPasswordCount;
        this.mediumPasswordCount = mediumPasswordCount;
        this.weakPasswordCount = weakPasswordCount;
    }

    public long getTotalCredentials() {
        return totalCredentials;
    }

    public long getStrongPasswordCount() {
        return strongPasswordCount;
    }

    public long getMediumPasswordCount() {
        return mediumPasswordCount;
    }

    public long getWeakPasswordCount() {
        return weakPasswordCount;
    }
}