package com.securevault.repository;

import com.securevault.entity.RiskLevel;
import com.securevault.entity.SecurityAlert;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SecurityAlertRepository
        extends JpaRepository<SecurityAlert, Long> {

    List<SecurityAlert> findTop10ByOrderByCreatedAtDesc();

    List<SecurityAlert> findTop10ByUserIdOrderByCreatedAtDesc(Long userId);

    List<SecurityAlert> findByResolvedFalseOrderByCreatedAtDesc();

    long countByResolvedFalse();

    long countByRiskLevel(RiskLevel riskLevel);
}