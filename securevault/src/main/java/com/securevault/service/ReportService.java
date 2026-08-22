package com.securevault.service;

import com.securevault.entity.AuditLog;
import com.securevault.entity.Credential;
import com.securevault.repository.AuditLogRepository;
import com.securevault.repository.CredentialRepository;
import com.securevault.util.AESUtil;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ReportService {

    private final AuditLogRepository auditLogRepository;
    private final CredentialRepository credentialRepository;
    private final AESUtil aesUtil;

    public ReportService(
            AuditLogRepository auditLogRepository,
            CredentialRepository credentialRepository,
            AESUtil aesUtil) {

        this.auditLogRepository = auditLogRepository;
        this.credentialRepository = credentialRepository;
        this.aesUtil = aesUtil;
    }

    // ==============================
    // PASSWORD HEALTH REPORT
    // ==============================

    public Map<String, Object> getPasswordHealthReport() {

        List<Credential> credentials =
                credentialRepository.findAll();

        int totalCredentials = 0;
        int weakPasswordCount = 0;
        int mediumPasswordCount = 0;
        int strongPasswordCount = 0;

        for (Credential credential : credentials) {

            // Deleted credentials ignore
            if (credential.isDeleted()) {
                continue;
            }

            totalCredentials++;

            String password;

            try {
                password = aesUtil.decrypt(
                        credential.getEncryptedPassword()
                );
            } catch (Exception e) {
                continue;
            }

            if (password == null || password.isBlank()) {
                weakPasswordCount++;
                continue;
            }

            int score = calculatePasswordScore(password);

            if (score < 3) {
                weakPasswordCount++;
            } else if (score < 5) {
                mediumPasswordCount++;
            } else {
                strongPasswordCount++;
            }
        }

        Map<String, Object> report = new HashMap<>();

        report.put(
                "totalCredentials",
                totalCredentials
        );

        report.put(
                "weakPasswordCount",
                weakPasswordCount
        );

        report.put(
                "mediumPasswordCount",
                mediumPasswordCount
        );

        report.put(
                "strongPasswordCount",
                strongPasswordCount
        );

        return report;
    }


    // ==============================
    // PASSWORD STRENGTH
    // ==============================

    private int calculatePasswordScore(String password) {

        int score = 0;

        // Length
        if (password.length() >= 8) {
            score++;
        }

        if (password.length() >= 12) {
            score++;
        }

        // Lowercase
        if (password.matches(".*[a-z].*")) {
            score++;
        }

        // Uppercase
        if (password.matches(".*[A-Z].*")) {
            score++;
        }

        // Number
        if (password.matches(".*[0-9].*")) {
            score++;
        }

        // Special character
        if (password.matches(".*[^a-zA-Z0-9].*")) {
            score++;
        }

        return score;
    }


    // ==============================
    // LOGIN ACTIVITY REPORT
    // ==============================

    public List<AuditLog> getLoginActivity() {

        return auditLogRepository
                .findByActionOrderByTimestampDesc("LOGIN");
    }


    // ==============================
    // FAILED LOGIN REPORT
    // ==============================

    public List<AuditLog> getFailedLogins() {

        return auditLogRepository
                .findByActionOrderByTimestampDesc(
                        "LOGIN_FAILED"
                );
    }


    // ==============================
    // SECURITY SUMMARY
    // ==============================

    public Map<String, Object> getSecuritySummary() {

        Map<String, Object> summary =
                new HashMap<>();

        summary.put(
                "totalLoginAttempts",
                auditLogRepository.countByAction("LOGIN")
        );

        summary.put(
                "failedLoginCount",
                auditLogRepository.countByAction(
                        "LOGIN_FAILED"
                )
        );

        summary.put(
                "highRiskEvents",
                auditLogRepository.countByRiskLevel("HIGH")
        );

        summary.put(
                "mediumRiskEvents",
                auditLogRepository.countByRiskLevel("MEDIUM")
        );

        summary.put(
                "securityAlerts",
                auditLogRepository.countByAction(
                        "SECURITY_ALERT"
                )
        );

        summary.put(
                "newDeviceLogins",
                auditLogRepository.countByAction(
                        "NEW_DEVICE"
                )
        );

        return summary;
    }
}