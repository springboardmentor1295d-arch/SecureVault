package com.securevault.service;

import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class SecurityMonitoringService {

    private final AuditLogService auditLogService;

    private final Map<String, Integer> failedAttempts =
            new ConcurrentHashMap<>();

    // User ke known devices
    private final Map<String, Set<String>> knownDevices =
            new ConcurrentHashMap<>();

    public SecurityMonitoringService(AuditLogService auditLogService) {
        this.auditLogService = auditLogService;
    }

    public String recordFailedLogin(
            String email,
            Integer userId,
            String ipAddress,
            String deviceInfo) {

        int attempts = failedAttempts.merge(
                email,
                1,
                Integer::sum
        );

        String riskLevel;

        if (attempts >= 5) {
            riskLevel = "HIGH";
        } else if (attempts >= 3) {
            riskLevel = "MEDIUM";
        } else {
            riskLevel = "LOW";
        }

        auditLogService.log(
                "LOGIN_FAILED",
                "User",
                userId,
                email,
                ipAddress,
                deviceInfo,
                "FAILED",
                riskLevel
        );

        // Suspicious activity alert
        if (attempts >= 5) {
            auditLogService.log(
                    "SECURITY_ALERT",
                    "User",
                    userId,
                    email,
                    ipAddress,
                    deviceInfo,
                    "SUSPICIOUS",
                    "HIGH"
            );
        }

        return riskLevel;
    }

    public void recordSuccessfulLogin(
            String email,
            Integer userId,
            String ipAddress,
            String deviceInfo) {

        failedAttempts.remove(email);

        boolean newDevice = isNewDevice(
                email,
                deviceInfo
        );

        String riskLevel = newDevice ? "MEDIUM" : "LOW";

        auditLogService.log(
                "LOGIN",
                "User",
                userId,
                email,
                ipAddress,
                deviceInfo,
                "SUCCESS",
                riskLevel
        );

        // New device alert
        if (newDevice) {

            auditLogService.log(
                    "NEW_DEVICE",
                    "User",
                    userId,
                    email,
                    ipAddress,
                    deviceInfo,
                    "SUSPICIOUS",
                    "MEDIUM"
            );
        }
    }

    private boolean isNewDevice(
            String email,
            String deviceInfo) {

        if (deviceInfo == null || deviceInfo.isBlank()) {
            return false;
        }

        Set<String> devices = knownDevices.computeIfAbsent(
                email,
                key -> ConcurrentHashMap.newKeySet()
        );

        return !devices.add(deviceInfo);
    }

    public int getFailedAttempts(String email) {
        return failedAttempts.getOrDefault(email, 0);
    }
}