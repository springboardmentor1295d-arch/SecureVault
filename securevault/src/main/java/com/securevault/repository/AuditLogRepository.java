package com.securevault.repository;

import com.securevault.entity.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AuditLogRepository extends JpaRepository<AuditLog, Integer> {

    // Fetch user's audit logs in descending order of time
    List<AuditLog> findByPerformedByOrderByTimestampDesc(String performedBy);

    List<AuditLog> findByActionOrderByTimestampDesc(String action);

    long countByAction(String action);

    long countByRiskLevel(String riskLevel);

    long countByActionAndPerformedBy(String action, String performedBy);

    boolean existsByActionAndPerformedByAndDeviceInfo(String action, String performedBy, String deviceInfo);

    List<AuditLog> findByEntityIdAndAction(Integer entityId, String action);
}