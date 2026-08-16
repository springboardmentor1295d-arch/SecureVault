package com.securevault.service;

import com.securevault.dto.AnalyticsDashboard;
import com.securevault.entity.AuditLog;
import com.securevault.entity.SecurityAlert;
import com.securevault.entity.User;
import com.securevault.repository.AuditLogRepository;
import com.securevault.repository.CredentialRepository;
import com.securevault.repository.CredentialShareRepository;
import com.securevault.repository.LoginAttemptRepository;
import com.securevault.repository.SecurityAlertRepository;
import com.securevault.repository.UserRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AnalyticsDashboardService {

    private final UserRepository userRepository;
    private final CredentialRepository credentialRepository;
    private final CredentialShareRepository credentialShareRepository;
    private final LoginAttemptRepository loginAttemptRepository;
    private final SecurityAlertRepository securityAlertRepository;
    private final AuditLogRepository auditLogRepository;
    private final PasswordHealthService passwordHealthService;

    public AnalyticsDashboardService(
            UserRepository userRepository,
            CredentialRepository credentialRepository,
            CredentialShareRepository credentialShareRepository,
            LoginAttemptRepository loginAttemptRepository,
            SecurityAlertRepository securityAlertRepository,
            AuditLogRepository auditLogRepository,
            PasswordHealthService passwordHealthService) {

        this.userRepository = userRepository;
        this.credentialRepository = credentialRepository;
        this.credentialShareRepository = credentialShareRepository;
        this.loginAttemptRepository = loginAttemptRepository;
        this.securityAlertRepository = securityAlertRepository;
        this.auditLogRepository = auditLogRepository;
        this.passwordHealthService = passwordHealthService;
    }

    public AnalyticsDashboard getDashboard(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        /*
         * Total active credentials owned by current user
         */
        long totalCredentials =
                credentialRepository
                        .findByUserIdAndDeletedFalse(user.getId())
                        .size();

        /*
         * Credentials currently shared with the current user
         */
        long sharedCredentials =
                credentialShareRepository
                        .findSharedCredentials(user.getId())
                        .size();

        /*
         * Weak passwords
         */
        long weakPasswordCount =
                passwordHealthService
                        .generateReport(email)
                        .getWeakPasswordCount();

        /*
         * Failed login attempts
         */
        long failedLoginCount =
                loginAttemptRepository
                        .countByEmailAndSuccessFalse(email);

        /*
         * Latest security alerts
         */
        List<SecurityAlert> recentSecurityAlerts =
                securityAlertRepository
                        .findTop10ByUserIdOrderByCreatedAtDesc(
                                user.getId()
                        );

        /*
         * Latest user activity
         */
        List<AuditLog> recentUserActivity =
                auditLogRepository
                        .findByPerformedByOrderByTimestampDesc(email)
                        .stream()
                        .limit(10)
                        .toList();

        return new AnalyticsDashboard(
                totalCredentials,
                sharedCredentials,
                weakPasswordCount,
                failedLoginCount,
                recentSecurityAlerts,
                recentUserActivity
        );
    }
}