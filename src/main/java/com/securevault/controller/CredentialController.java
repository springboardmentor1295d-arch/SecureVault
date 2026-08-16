package com.securevault.controller;

import com.securevault.dto.CredentialRequest;
import com.securevault.dto.CredentialResponse;
import com.securevault.entity.Category;
import com.securevault.service.CredentialService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.securevault.response.ApiResponse;
import com.securevault.dto.PaginatedResponse;
import org.springframework.cache.annotation.Cacheable;

import org.springframework.security.core.Authentication;

import java.security.Principal;
import java.util.List;
import lombok.extern.slf4j.Slf4j;


@Slf4j
@RestController
@RequestMapping("/api/vault")
public class CredentialController {

    private final CredentialService credentialService;

    public CredentialController(CredentialService credentialService) {
        this.credentialService = credentialService;
    }

    // Create Credential
    @PostMapping
    public ResponseEntity<ApiResponse<CredentialResponse>> addCredential(
            @RequestBody CredentialRequest request,
            Principal principal) {

        log.info("Request Thread : {}",
                Thread.currentThread().getName());

        CredentialResponse response = credentialService.addCredential(
                request,
                principal.getName());

        ApiResponse<CredentialResponse> apiResponse =
                new ApiResponse<>(
                        true,
                        "Credential Saved Successfully",
                        response
                );

        return ResponseEntity.ok(apiResponse);
    }

    // Get All Credentials / Filter by Category
    @GetMapping
    public ResponseEntity<ApiResponse<PaginatedResponse<CredentialResponse>>> getCredentials(

            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "title") String sortBy,
            @RequestParam(defaultValue = "asc") String direction,

            @RequestParam(required = false) Category category,
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String username,
            @RequestParam(required = false) String website,

            Principal principal
    ) {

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

        ApiResponse<PaginatedResponse<CredentialResponse>> apiResponse =
                new ApiResponse<>(
                        true,
                        "Credentials fetched successfully",
                        response
                );

        return ResponseEntity.ok(apiResponse);
    }

    // Get Credential Categories
    @GetMapping("/categories")
    public ResponseEntity<ApiResponse<List<Category>>> getCategories() {

        List<Category> categories = credentialService.getCategories();

        ApiResponse<List<Category>> apiResponse =
                new ApiResponse<>(
                        true,
                        "Categories fetched successfully",
                        categories
                );

        return ResponseEntity.ok(apiResponse);
    }

    @PutMapping("/{credentialId}/restore")
    public ResponseEntity<ApiResponse<String>> restoreCredential(
            @PathVariable Long credentialId,
            Authentication authentication) {

        credentialService.restoreCredential(
                credentialId,
                authentication.getName());

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Credential restored successfully",
                        null
                ));
    }

    @GetMapping("/recycle-bin")
    public ResponseEntity<ApiResponse<List<CredentialResponse>>> getRecycleBin(
            Authentication authentication) {

        List<CredentialResponse> credentials =
                credentialService.getDeletedCredentials(authentication.getName());

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Deleted credentials fetched successfully",
                        credentials
                )
        );
    }

    // Get Credential By Id
    @GetMapping("/{credentialId}")
    public ResponseEntity<ApiResponse<CredentialResponse>> getCredentialById(
            @PathVariable Long credentialId,
            Principal principal) {

        CredentialResponse response = credentialService.getCredentialById(
                credentialId,
                principal.getName());

        ApiResponse<CredentialResponse> apiResponse =
                new ApiResponse<>(
                        true,
                        "Credential fetched successfully",
                        response
                );

        return ResponseEntity.ok(apiResponse);
    }

    // Search Credential
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<CredentialResponse>>> searchCredentials(
            @RequestParam String keyword,
            Principal principal) {

        List<CredentialResponse> response =
                credentialService.searchCredentials(
                        principal.getName(),
                        keyword);

        ApiResponse<List<CredentialResponse>> apiResponse =
                new ApiResponse<>(
                        true,
                        "Search completed successfully",
                        response
                );

        return ResponseEntity.ok(apiResponse);
    }

    // Update Credential
    @PutMapping("/{credentialId}")
    public ResponseEntity<ApiResponse<CredentialResponse>> updateCredential(
            @PathVariable Long credentialId,
            @RequestBody CredentialRequest request,
            Principal principal) {

        log.info("Request Thread : {}",
                Thread.currentThread().getName());

        CredentialResponse response = credentialService.updateCredential(
                credentialId,
                principal.getName(),
                request);

        ApiResponse<CredentialResponse> apiResponse =
                new ApiResponse<>(
                        true,
                        "Credential Updated Successfully",
                        response
                );

        return ResponseEntity.ok(apiResponse);
    }

    // Delete Credential
    @DeleteMapping("/{credentialId}")
    public ResponseEntity<ApiResponse<Void>> deleteCredential(
            @PathVariable Long credentialId,
            Principal principal) {

        log.info("Request Thread : {}",
                Thread.currentThread().getName());

        credentialService.deleteCredential(
                credentialId,
                principal.getName());

        ApiResponse<Void> apiResponse =
                new ApiResponse<>(
                        true,
                        "Credential deleted successfully",
                        null
                );

        return ResponseEntity.ok(apiResponse);
    }

    @DeleteMapping("/{credentialId}/permanent")
    public ResponseEntity<ApiResponse<String>> permanentlyDeleteCredential(
            @PathVariable Long credentialId,
            Authentication authentication) {

        credentialService.permanentlyDeleteCredential(
                credentialId,
                authentication.getName());

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Credential permanently deleted",
                        null
                ));
    }

    // Logged In User
    @GetMapping("/me")
    public ResponseEntity<String> me(Principal principal) {
        return ResponseEntity.ok(principal.getName());
    }
}