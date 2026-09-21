package com.securevault.service.impl;

import java.util.List;

import org.springframework.stereotype.Service;

import com.securevault.entity.AuditLog;
import com.securevault.entity.User;
import com.securevault.repository.AuditLogRepository;
import com.securevault.service.AuditLogService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuditLogServiceImpl implements AuditLogService {

    private final AuditLogRepository auditLogRepository;

    // Existing method - used by Credential module
    @Override
    public void saveAuditLog(
            String action,
            String entityType,
            Long entityId,
            User user) {

        AuditLog auditLog = new AuditLog();

        auditLog.setAction(action);
        auditLog.setEntityType(entityType);
        auditLog.setEntityId(entityId);
        auditLog.setPerformedBy(user.getEmail());

        auditLogRepository.save(auditLog);
    }

    // Existing method - used for login failures
    @Override
    public void saveAuditLog(
            String action,
            String entityType,
            Long entityId,
            String performedBy) {

        AuditLog auditLog = new AuditLog();

        auditLog.setAction(action);
        auditLog.setEntityType(entityType);
        auditLog.setEntityId(entityId);
        auditLog.setPerformedBy(performedBy);

        auditLogRepository.save(auditLog);
    }

    // New method - security monitoring with IP, device and risk
    @Override
    public void saveAuditLog(
            String action,
            String entityType,
            Long entityId,
            String performedBy,
            String ipAddress,
            String deviceInfo,
            String riskLevel,
            String details) {

        AuditLog auditLog = new AuditLog();

        auditLog.setAction(action);
        auditLog.setEntityType(entityType);
        auditLog.setEntityId(entityId);
        auditLog.setPerformedBy(performedBy);

        auditLog.setIpAddress(ipAddress);
        auditLog.setDeviceInfo(deviceInfo);
        auditLog.setRiskLevel(riskLevel);
        auditLog.setDetails(details);

        auditLogRepository.save(auditLog);
    }

    @Override
    public List<AuditLog> getMyAuditLogs(User user) {

        return auditLogRepository
                .findByPerformedByOrderByTimestampDesc(
                        user.getEmail());
    }
}