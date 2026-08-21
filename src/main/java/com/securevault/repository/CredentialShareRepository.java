package com.securevault.repository;

import com.securevault.entity.CredentialShare;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CredentialShareRepository extends JpaRepository<CredentialShare, Long> {

    Optional<CredentialShare> findByCredentialIdAndSharedWithUserIdAndActiveTrue(
            Long credentialId,
            Long userId
    );

    boolean existsByCredentialIdAndSharedWithUserIdAndActiveTrue(
            Long credentialId,
            Long userId
    );

    List<CredentialShare> findBySharedWithUserIdAndActiveTrue(
            Long userId
    );

    Optional<CredentialShare> findByIdAndActiveTrue(
            Long id
    );

    @Query("""
        SELECT cs
        FROM CredentialShare cs
        JOIN FETCH cs.credential
        JOIN FETCH cs.owner
        JOIN FETCH cs.sharedWithUser
        WHERE cs.sharedWithUser.id = :userId
        AND cs.active = true
    """)
    List<CredentialShare> findSharedCredentials(
            @Param("userId") Long userId
    );

    List<CredentialShare> findByOwnerIdAndActiveTrue(
            Long ownerId
    );

    void deleteByCredentialId(
            Long credentialId
    );
}