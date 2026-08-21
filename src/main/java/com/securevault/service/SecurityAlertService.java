package com.securevault.service;

import com.securevault.entity.RiskLevel;
import com.securevault.entity.SecurityAlert;
import com.securevault.repository.SecurityAlertRepository;

import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class SecurityAlertService {

    private final SecurityAlertRepository securityAlertRepository;

    public SecurityAlertService(
            SecurityAlertRepository securityAlertRepository) {

        this.securityAlertRepository = securityAlertRepository;
    }

    /**
     * Generate an alert for a suspicious login event.
     */
    public void generateLoginAlert(
            Long userId,
            String email,
            String alertType,
            String message,
            RiskLevel riskLevel) {

        SecurityAlert alert = new SecurityAlert();

        alert.setUserId(userId);
        alert.setAlertType(alertType);
        alert.setMessage(message);
        alert.setRiskLevel(riskLevel);
        alert.setCreatedAt(LocalDateTime.now());
        alert.setResolved(false);

        securityAlertRepository.save(alert);
    }
}