package com.securevault.repository;

import com.securevault.entity.Category;
import com.securevault.entity.Credential;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CredentialRepository
        extends JpaRepository<Credential, Long>,
        JpaSpecificationExecutor<Credential> {

    Optional<Credential> findByIdAndUserIdAndDeletedFalse(
            Long credentialId,
            Long userId
    );

    @Query("""
        SELECT c FROM Credential c
        WHERE c.user.id = :userId
        AND c.deleted = false
        AND (
            LOWER(c.title) LIKE LOWER(CONCAT('%', :keyword, '%'))
            OR LOWER(c.username) LIKE LOWER(CONCAT('%', :keyword, '%'))
            OR LOWER(c.website) LIKE LOWER(CONCAT('%', :keyword, '%'))
        )
        """)
    List<Credential> searchCredential(
            @Param("userId") Long userId,
            @Param("keyword") String keyword
    );

    List<Credential> findByUserIdAndDeletedFalse(Long userId);

    List<Credential> findByTitleContainingIgnoreCase(String title);

    List<Credential> findByUsernameContainingIgnoreCase(String username);

    List<Credential> findByWebsiteContainingIgnoreCase(String website);

    List<Credential> findByUserIdAndCategory(
            Long userId,
            Category category
    );

    long countByUserId(Long userId);

    long countByUserIdAndFavoriteTrueAndDeletedFalse(
            Long userId
    );

    @Override
    @EntityGraph(attributePaths = "user")
    Page<Credential> findAll(
            Specification<Credential> spec,
            Pageable pageable
    );

    List<Credential> findByUserIdAndDeletedTrue(Long userId);

    Optional<Credential> findByIdAndUserIdAndDeletedTrue(
            Long credentialId,
            Long userId
    );
}