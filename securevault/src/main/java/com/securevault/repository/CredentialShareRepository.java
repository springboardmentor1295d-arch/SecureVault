package com.securevault.repository;

import com.securevault.entity.CredentialShare;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CredentialShareRepository extends JpaRepository<CredentialShare, Integer> {

    // Check whether the same credential is already shared with the same user
    boolean existsByCredential_CredentialIdAndSharedWithUser_UserIdAndActiveTrue(
            Integer credentialId,
            Integer userId
    );

    long countByActiveTrue();

    // 1. Received Shares (Shared with Me)
    @Query("""
        SELECT cs
        FROM CredentialShare cs
        JOIN FETCH cs.credential
        JOIN FETCH cs.owner
        JOIN FETCH cs.sharedWithUser
        WHERE cs.sharedWithUser.userId = :userId
        AND cs.active = true
    """)
    List<CredentialShare> findActiveReceivedSharesWithDetails(
            @Param("userId") Integer userId
    );

    // 2. Sent Shares (Shared by Me)
    @Query("""
        SELECT cs
        FROM CredentialShare cs
        JOIN FETCH cs.credential
        JOIN FETCH cs.owner
        JOIN FETCH cs.sharedWithUser
        WHERE cs.owner.userId = :userId
        AND cs.active = true
    """)
    List<CredentialShare> findActiveSentSharesWithDetails(
            @Param("userId") Integer userId
    );

    // Find a particular active share
    Optional<CredentialShare> findByIdAndActiveTrue(Integer id);

    // Check active sharing between credential and user
    Optional<CredentialShare> findByCredential_CredentialIdAndSharedWithUser_UserIdAndActiveTrue(
            Integer credentialId,
            Integer userId
    );

    // Find all shares of a credential
    List<CredentialShare> findByCredential_CredentialId(Integer credentialId);
}