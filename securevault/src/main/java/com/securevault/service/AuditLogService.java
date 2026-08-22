package com.securevault.service;

import com.securevault.dto.AuditLogResponse;
import com.securevault.entity.AuditLog;
import com.securevault.repository.AuditLogRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    public AuditLogService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    // =========================
    // GENERAL AUDIT LOG
    // =========================

    public void log(
            String action,
            String entityType,
            Integer entityId,
            String performedBy) {

        AuditLog auditLog = new AuditLog();

        auditLog.setAction(action);
        auditLog.setEntityType(entityType);
        auditLog.setEntityId(entityId);
        auditLog.setPerformedBy(performedBy);
        auditLog.setTimestamp(LocalDateTime.now());

        auditLogRepository.save(auditLog);
    }


    // =========================
    // SECURITY / LOGIN AUDIT
    // =========================

    public void log(
            String action,
            String entityType,
            Integer entityId,
            String performedBy,
            String ipAddress,
            String deviceInfo,
            String status,
            String riskLevel) {

        AuditLog auditLog = new AuditLog();

        auditLog.setAction(action);
        auditLog.setEntityType(entityType);
        auditLog.setEntityId(entityId);
        auditLog.setPerformedBy(performedBy);
        auditLog.setTimestamp(LocalDateTime.now());

        auditLog.setIpAddress(ipAddress);
        auditLog.setDeviceInfo(deviceInfo);
        auditLog.setStatus(status);
        auditLog.setRiskLevel(riskLevel);

        auditLogRepository.save(auditLog);
    }


    // =========================
    // GET ALL AUDIT LOGS
    // =========================

    public List<AuditLog> getAllLogs() {
        return auditLogRepository.findAll();
    }


    // =========================
    // NEW DEVICE DETECTION
    // =========================

    public boolean isNewDevice(
            String email,
            String deviceInfo) {

        if (deviceInfo == null || deviceInfo.isBlank()) {
            return false;
        }

        return !auditLogRepository
                .existsByActionAndPerformedByAndDeviceInfo(
                        "LOGIN",
                        email,
                        deviceInfo
                );
    }


    // =========================
    // FAILED LOGIN COUNT
    // =========================

    public long countFailedLogins(String email) {

        return auditLogRepository
                .countByActionAndPerformedBy(
                        "LOGIN_FAILED",
                        email
                );
    }


    // =========================
    // SUSPICIOUS LOGIN
    // =========================

    public boolean isSuspiciousLogin(String email) {

        long failedAttempts =
                countFailedLogins(email);

        return failedAttempts >= 3;
    }


    // =========================
    // RISK LEVEL
    // =========================

    public String calculateRiskLevel(
            long failedAttempts,
            boolean newDevice) {

        if (failedAttempts >= 5) {
            return "HIGH";
        }

        if (failedAttempts >= 3 || newDevice) {
            return "MEDIUM";
        }

        return "LOW";
    }


    // =========================
    // FAILED LOGIN SECURITY ALERT
    // =========================

    public void handleFailedLogin(
            Integer userId,
            String performedBy,
            String ipAddress,
            String deviceInfo) {

        long failedAttempts =
                auditLogRepository
                        .countByActionAndPerformedBy(
                                "LOGIN_FAILED",
                                performedBy
                        );

        String riskLevel =
                calculateRiskLevel(
                        failedAttempts,
                        false
                );

        if (failedAttempts >= 3) {

            log(
                    "SECURITY_ALERT",
                    "User",
                    userId,
                    performedBy,
                    ipAddress,
                    deviceInfo,
                    "SUSPICIOUS",
                    riskLevel
            );
        }
    }

    // ==========================================
    // GET LOGS FOR LOGGED IN USER
    // ==========================================
    public List<AuditLogResponse> getLogsByUserEmail(String email) {
        List<AuditLog> logs = auditLogRepository.findByPerformedByOrderByTimestampDesc(email);
        return logs.stream().map(log -> {
            AuditLogResponse res = new AuditLogResponse();
            res.setId(log.getId());
            res.setAction(log.getAction());
            res.setEntityType(log.getEntityType());
            res.setEntityId(log.getEntityId());
            res.setPerformedBy(log.getPerformedBy());
            res.setIpAddress(log.getIpAddress());
            res.setDeviceInfo(log.getDeviceInfo());
            res.setStatus(log.getStatus());
            res.setRiskLevel(log.getRiskLevel() != null ? log.getRiskLevel() : "LOW");
            res.setAlertMessage(log.getAlertMessage());
            res.setTimestamp(log.getTimestamp());
            return res;
        }).toList();
    }
}