package com.securevault.repository;

import com.securevault.entity.PasswordHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PasswordHistoryRepository
        extends JpaRepository<PasswordHistory, Long> {

    List<PasswordHistory> findTop5ByCredentialIdOrderByVersionDesc(
            Long credentialId
    );

    void deleteByCredentialId(Long credentialId);
}