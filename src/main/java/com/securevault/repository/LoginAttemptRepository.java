package com.securevault.repository;

import com.securevault.entity.LoginAttempt;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import com.securevault.entity.RiskLevel;

public interface LoginAttemptRepository
        extends JpaRepository<LoginAttempt, Long> {

    long countByEmailAndSuccessFalseAndTimestampAfter(
            String email,
            LocalDateTime timestamp
    );

    List<LoginAttempt> findTop10ByEmailAndSuccessTrueOrderByTimestampDesc(
            String email
    );

    long countBySuccessFalse();

    long countBySuccessTrue();

    long countByEmail(String email);

    long countByEmailAndSuccessTrue(String email);

    long countByEmailAndSuccessFalse(String email);

    List<LoginAttempt> findTop10ByEmailOrderByTimestampDesc(String email);

    long countByEmailAndRiskLevel(
            String email,
            RiskLevel riskLevel
    );
}