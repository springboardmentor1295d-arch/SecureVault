package com.securevault.controller;

import com.securevault.dto.CredentialRequest;
import com.securevault.dto.CredentialResponse;
import com.securevault.dto.PaginatedResponse;
import com.securevault.entity.Category;
import com.securevault.response.ApiResponse;
import com.securevault.service.CredentialService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/vault")
public class CredentialController {

    private final CredentialService credentialService;

    public CredentialController(
            CredentialService credentialService) {

        this.credentialService = credentialService;
    }

    // =========================================================
    // CREATE
    // =========================================================

    @PostMapping
    public ResponseEntity<ApiResponse<CredentialResponse>>
    addCredential(
            @RequestBody CredentialRequest request,
            Principal principal) {

        CredentialResponse response =
                credentialService.addCredential(
                        request,
                        principal.getName()
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Credential Saved Successfully",
                        response
                )
        );
    }

    // =========================================================
    // GET / FILTER / PAGINATION
    // =========================================================

    @GetMapping
    public ResponseEntity<
            ApiResponse<PaginatedResponse<CredentialResponse>>
            > getCredentials(

            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "title") String sortBy,
            @RequestParam(defaultValue = "asc") String direction,

            @RequestParam(required = false) Category category,
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String username,
            @RequestParam(required = false) String website,

            Principal principal) {

        PaginatedResponse<CredentialResponse> response =
                credentialService.getCredentials(
                        principal.getName(),
                        page,
                        size,
                        sortBy,
                        direction,
                        category,
                        title,
                        username,
                        website
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Credentials fetched successfully",
                        response
                )
        );
    }

    // =========================================================
    // CATEGORIES
    // =========================================================

    @GetMapping("/categories")
    public ResponseEntity<ApiResponse<List<Category>>>
    getCategories() {

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Categories fetched successfully",
                        credentialService.getCategories()
                )
        );
    }

    // =========================================================
    // SEARCH
    // =========================================================

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<CredentialResponse>>>
    searchCredentials(
            @RequestParam String keyword,
            Principal principal) {

        List<CredentialResponse> response =
                credentialService.searchCredentials(
                        principal.getName(),
                        keyword
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Search completed successfully",
                        response
                )
        );
    }

    // =========================================================
    // RECYCLE BIN
    // =========================================================

    @GetMapping("/recycle-bin")
    public ResponseEntity<
            ApiResponse<List<CredentialResponse>>
            > getRecycleBin(
            Authentication authentication) {

        List<CredentialResponse> credentials =
                credentialService.getDeletedCredentials(
                        authentication.getName()
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Deleted credentials fetched successfully",
                        credentials
                )
        );
    }

    // =========================================================
    // GET BY ID
    // =========================================================

    @GetMapping("/{credentialId}")
    public ResponseEntity<ApiResponse<CredentialResponse>>
    getCredentialById(
            @PathVariable Long credentialId,
            Principal principal) {

        CredentialResponse response =
                credentialService.getCredentialById(
                        credentialId,
                        principal.getName()
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Credential fetched successfully",
                        response
                )
        );
    }

    // =========================================================
    // UPDATE
    // =========================================================

    @PutMapping("/{credentialId}")
    public ResponseEntity<ApiResponse<CredentialResponse>>
    updateCredential(
            @PathVariable Long credentialId,
            @RequestBody CredentialRequest request,
            Principal principal) {

        CredentialResponse response =
                credentialService.updateCredential(
                        credentialId,
                        principal.getName(),
                        request
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Credential Updated Successfully",
                        response
                )
        );
    }

    // =========================================================
    // FAVORITE
    // =========================================================

    @PutMapping("/{credentialId}/favorite")
    public ResponseEntity<ApiResponse<CredentialResponse>>
    toggleFavorite(
            @PathVariable Long credentialId,
            Authentication authentication) {

        CredentialResponse response =
                credentialService.toggleFavorite(
                        credentialId,
                        authentication.getName()
                );

        String message =
                Boolean.TRUE.equals(response.getFavorite())
                        ? "Credential added to favorites"
                        : "Credential removed from favorites";

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        message,
                        response
                )
        );
    }

    // =========================================================
    // SOFT DELETE
    // =========================================================

    @DeleteMapping("/{credentialId}")
    public ResponseEntity<ApiResponse<Void>>
    deleteCredential(
            @PathVariable Long credentialId,
            Principal principal) {

        credentialService.deleteCredential(
                credentialId,
                principal.getName()
        );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Credential deleted successfully",
                        null
                )
        );
    }

    // =========================================================
    // RESTORE
    // =========================================================

    @PutMapping("/{credentialId}/restore")
    public ResponseEntity<ApiResponse<String>>
    restoreCredential(
            @PathVariable Long credentialId,
            Authentication authentication) {

        credentialService.restoreCredential(
                credentialId,
                authentication.getName()
        );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Credential restored successfully",
                        null
                )
        );
    }

    // =========================================================
    // PERMANENT DELETE
    // =========================================================

    @DeleteMapping("/{credentialId}/permanent")
    public ResponseEntity<ApiResponse<String>>
    permanentlyDeleteCredential(
            @PathVariable Long credentialId,
            Authentication authentication) {

        credentialService.permanentlyDeleteCredential(
                credentialId,
                authentication.getName()
        );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Credential permanently deleted",
                        null
                )
        );
    }

    // =========================================================
    // CURRENT USER
    // =========================================================

    @GetMapping("/me")
    public ResponseEntity<String> me(
            Principal principal) {

        return ResponseEntity.ok(
                principal.getName()
        );
    }
}