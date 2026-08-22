package com.securevault.repository;

import com.securevault.entity.PasswordHistory;
import com.securevault.entity.Credential;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

public interface PasswordHistoryRepository extends JpaRepository<PasswordHistory, Integer> {

    List<PasswordHistory> findTop5ByCredentialOrderByVersionDesc(Credential credential);

    PasswordHistory findTopByCredentialOrderByVersionDesc(Credential credential);

    @Modifying
    @Transactional
    @Query("DELETE FROM PasswordHistory ph WHERE ph.credential.credentialId = :credentialId")
    void deleteByCredential_CredentialId(@Param("credentialId") Integer credentialId);
    
}