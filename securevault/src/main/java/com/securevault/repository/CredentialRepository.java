package com.securevault.repository;

import com.securevault.entity.Credential;
import com.securevault.entity.User;
import com.securevault.enums.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CredentialRepository extends JpaRepository<Credential, Integer>, JpaSpecificationExecutor<Credential> {

    List<Credential> findByTitleContainingIgnoreCaseOrUsernameContainingIgnoreCaseOrWebsiteUrlContainingIgnoreCase(
            String title,
            String username,
            String websiteUrl
    );

    List<Credential> findByCategory(Category category);

    // Fixed: uses 'deleted = false' and 'isFavorite = true'
    @Query("SELECT c FROM Credential c WHERE c.user.userId = :userId AND c.deleted = false AND c.isFavorite = true")
    List<Credential> findActiveFavoritesByUserId(@Param("userId") Integer userId);

    // Alternate method-name syntax
    List<Credential> findByUser_UserIdAndDeletedFalseAndIsFavoriteTrue(Integer userId);

    // Filter by logged-in user and ignore soft-deleted items
    List<Credential> findByUserAndDeletedFalse(User user);
    
    List<Credential> findByUserAndDeletedTrue(User user);

    @Query("SELECT c FROM Credential c WHERE c.user = :user AND c.deleted = false")
    List<Credential> findAllByUser(@Param("user") User user);

    List<Credential> findByDeletedTrue();
}