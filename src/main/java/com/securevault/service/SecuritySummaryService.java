package com.securevault.service;

import com.securevault.dto.SecuritySummary;
import com.securevault.entity.RiskLevel;
import com.securevault.entity.User;
import com.securevault.repository.LoginAttemptRepository;
import com.securevault.repository.SecurityAlertRepository;
import com.securevault.repository.UserRepository;

import org.springframework.stereotype.Service;

@Service
public class SecuritySummaryService {

    private final UserRepository userRepository;
    private final LoginAttemptRepository loginAttemptRepository;
    private final SecurityAlertRepository securityAlertRepository;

    public SecuritySummaryService(
            UserRepository userRepository,
            LoginAttemptRepository loginAttemptRepository,
            SecurityAlertRepository securityAlertRepository) {

        this.userRepository = userRepository;
        this.loginAttemptRepository = loginAttemptRepository;
        this.securityAlertRepository = securityAlertRepository;
    }

    public SecuritySummary generateSummary(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        long totalLoginAttempts =
                loginAttemptRepository.countByEmail(email);

        long successfulLogins =
                loginAttemptRepository
                        .countByEmailAndSuccessTrue(email);

        long failedLogins =
                loginAttemptRepository
                        .countByEmailAndSuccessFalse(email);

        long highRiskAttempts =
                loginAttemptRepository
                        .countByEmailAndRiskLevel(
                                email,
                                RiskLevel.HIGH
                        );

        long mediumRiskAttempts =
                loginAttemptRepository
                        .countByEmailAndRiskLevel(
                                email,
                                RiskLevel.MEDIUM
                        );

        long lowRiskAttempts =
                loginAttemptRepository
                        .countByEmailAndRiskLevel(
                                email,
                                RiskLevel.LOW
                        );

        long recentSecurityAlerts =
                securityAlertRepository
                        .findTop10ByUserIdOrderByCreatedAtDesc(
                                user.getId()
                        )
                        .size();

        return new SecuritySummary(
                totalLoginAttempts,
                successfulLogins,
                failedLogins,
                highRiskAttempts,
                mediumRiskAttempts,
                lowRiskAttempts,
                recentSecurityAlerts
        );
    }
}