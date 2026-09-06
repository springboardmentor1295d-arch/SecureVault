package com.securevault.service;

import com.securevault.entity.AuditLog;
import com.securevault.entity.Credential;
import com.securevault.repository.AuditLogRepository;
import com.securevault.repository.CredentialRepository;
import com.securevault.repository.CredentialShareRepository;

import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class DashboardService {

    private final CredentialRepository credentialRepository;
    private final AuditLogRepository auditLogRepository;
    private final CredentialShareRepository credentialShareRepository;
    private final ReportService reportService;

  public DashboardService(
        CredentialRepository credentialRepository,
        AuditLogRepository auditLogRepository,
        CredentialShareRepository credentialShareRepository,
        ReportService reportService) {

    this.credentialRepository = credentialRepository;
    this.auditLogRepository = auditLogRepository;
    this.credentialShareRepository = credentialShareRepository;
    this.reportService = reportService;
}

    public Map<String, Object> getDashboard() {

        Map<String, Object> dashboard = new HashMap<>();

        // Total credentials
        List<Credential> credentials =
                credentialRepository.findAll();

        long totalCredentials = credentials.stream()
                .filter(c -> !c.isDeleted())
                .count();

        dashboard.put(
                "totalCredentials",
                totalCredentials
        );

        // Shared credentials
        /*
         * SharedCredential entity/repository agar already bana hai
         * to yahan uska count add karenge.
         */
        long sharedCredentials =
        credentialShareRepository.countByActiveTrue();

dashboard.put(
        "sharedCredentials",
        sharedCredentials
);

        // Weak passwords
        /*
         * Password encrypted hai, isliye proper password
         * health calculation next step mein add karenge.
         */
        Map<String, Object> passwordHealth =
        reportService.getPasswordHealthReport();

dashboard.put(
        "weakPasswordCount",
        passwordHealth.get("weakPasswordCount")
);

        // Failed login count
        long failedLoginCount =
                auditLogRepository.countByAction(
                        "LOGIN_FAILED"
                );

        dashboard.put(
                "failedLoginCount",
                failedLoginCount
        );

        // Recent security alerts
        List<AuditLog> securityAlerts =
                auditLogRepository
                        .findByActionOrderByTimestampDesc(
                                "SECURITY_ALERT"
                        );

        dashboard.put(
                "recentSecurityAlerts",
                securityAlerts.stream()
                        .limit(10)
                        .toList()
        );

        // Recent user activity
        List<AuditLog> recentActivity =
                auditLogRepository
                        .findAll()
                        .stream()
                        .sorted(
                                (a, b) -> b.getTimestamp()
                                        .compareTo(a.getTimestamp())
                        )
                        .limit(10)
                        .toList();

        dashboard.put(
                "recentUserActivity",
                recentActivity
        );

        return dashboard;
    }


    public Map<String, Object> getSecuritySummary() {

    Map<String, Object> summary = new HashMap<>();

    summary.put(
            "totalLoginAttempts",
            auditLogRepository.countByAction("LOGIN")
    );

    summary.put(
            "failedLoginCount",
            auditLogRepository.countByAction("LOGIN_FAILED")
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
            auditLogRepository.countByAction("SECURITY_ALERT")
    );

    summary.put(
            "newDeviceLogins",
            auditLogRepository.countByAction("NEW_DEVICE")
    );

    return summary;
}
}