package com.securevault.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.securevault.entity.AuditLog;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

    List<AuditLog> findByPerformedByOrderByTimestampDesc(String performedBy);

    long countByPerformedByAndActionAndTimestampAfter(
            String performedBy,
            String action,
            LocalDateTime timestamp
    );

}