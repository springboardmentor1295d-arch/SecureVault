package com.securevault.service;

import java.util.List;

import com.securevault.entity.AuditLog;
import com.securevault.entity.User;

public interface AuditLogService {

    // Existing audit logging for authenticated users
    void saveAuditLog(
            String action,
            String entityType,
            Long entityId,
            User user
    );

    // Audit logging when only email/identifier is available
    void saveAuditLog(
            String action,
            String entityType,
            Long entityId,
            String performedBy
    );

    // Security monitoring with IP, device, risk and details
    void saveAuditLog(
            String action,
            String entityType,
            Long entityId,
            String performedBy,
            String ipAddress,
            String deviceInfo,
            String riskLevel,
            String details
    );

    List<AuditLog> getMyAuditLogs(User user);
}