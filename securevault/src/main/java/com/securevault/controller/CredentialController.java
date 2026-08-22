package com.securevault.controller;

import com.securevault.dto.ApiResponse;
import com.securevault.dto.CreateCredentialRequest;
import com.securevault.dto.CredentialResponse;
import com.securevault.dto.UpdateCredentialRequest;
import com.securevault.enums.Category;
import com.securevault.service.CredentialService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/vault")
public class CredentialController {

    private final CredentialService credentialService;

    public CredentialController(CredentialService credentialService) {
        this.credentialService = credentialService;
    }

    // =========================================================
    // CREATE
    // =========================================================
    @PostMapping
    public ApiResponse<String> saveCredential(
            @Valid @RequestBody CreateCredentialRequest request,
            Authentication authentication) {

        String email = authentication != null ? authentication.getName() : null;
        String message = credentialService.saveCredential(request, email);

        return new ApiResponse<>(true, message, null);
    }

    // =========================================================
    // ALL (CURRENT LOGGED IN USER)
    // =========================================================
    @GetMapping("/all")
    public ApiResponse<List<CredentialResponse>> getAllCredentials(Authentication authentication) {
        String email = authentication != null ? authentication.getName() : null;
        List<CredentialResponse> list = credentialService.getAllCredentials(email);

        return new ApiResponse<>(true, "Credentials fetched successfully", list);
    }

    // =========================================================
    // UPDATE
    // =========================================================
    @PutMapping("/{credentialId}")
    public ApiResponse<String> updateCredential(
            @PathVariable Integer credentialId,
            @Valid @RequestBody UpdateCredentialRequest request,
            Authentication authentication) {

        String email = authentication != null ? authentication.getName() : null;
        String message = credentialService.updateCredential(credentialId, request, email);

        return new ApiResponse<>(true, message, null);
    }

    // =========================================================
    // DELETE (SOFT DELETE TO TRASH)
    // =========================================================
    @DeleteMapping("/{credentialId}")
    public ApiResponse<String> deleteCredential(
            @PathVariable Integer credentialId,
            Authentication authentication) {

        String email = authentication != null ? authentication.getName() : null;
        String message = credentialService.deleteCredential(credentialId, email);

        return new ApiResponse<>(true, message, null);
    }

    // =========================================================
    // TRASH (FETCH SOFT DELETED)
    // =========================================================
    @GetMapping("/trash")
    public ApiResponse<List<CredentialResponse>> getTrash(Authentication authentication) {
        String email = authentication != null ? authentication.getName() : null;
        List<CredentialResponse> list = credentialService.getTrash(email);

        return new ApiResponse<>(true, "Trash fetched successfully", list);
    }

    // =========================================================
    // RESTORE
    // =========================================================
    @PutMapping("/{credentialId}/restore")
    public ApiResponse<String> restoreCredential(
            @PathVariable Integer credentialId,
            Authentication authentication) {

        String email = authentication != null ? authentication.getName() : null;
        String message = credentialService.restoreCredential(credentialId, email);

        return new ApiResponse<>(true, message, null);
    }

    // =========================================================
    // PERMANENT DELETE
    // =========================================================
    @DeleteMapping("/{credentialId}/permanent")
    public ApiResponse<String> permanentlyDeleteCredential(
            @PathVariable Integer credentialId,
            Authentication authentication) {

        String email = authentication != null ? authentication.getName() : null;
        String message = credentialService.permanentlyDeleteCredential(credentialId, email);

        return new ApiResponse<>(true, message, null);
    }

    // =========================================================
    // GET SINGLE
    // =========================================================
    @GetMapping("/{credentialId}")
    public ApiResponse<CredentialResponse> getCredential(
            @PathVariable Integer credentialId,
            Authentication authentication) {

        String email = authentication != null ? authentication.getName() : null;
        CredentialResponse response = credentialService.getCredentialByEmail(credentialId, email);

        return new ApiResponse<>(true, "Credential Found", response);
    }

    // =========================================================
    // CATEGORY
    // =========================================================
    @GetMapping("/category")
    public ApiResponse<List<CredentialResponse>> getCredentialsByCategory(
            @RequestParam Category category) {

        List<CredentialResponse> list = credentialService.getCredentialsByCategory(category);

        return new ApiResponse<>(true, "Category Filter Applied", list);
    }

    // =========================================================
    // SEARCH
    // =========================================================
    @GetMapping("/search")
    public ApiResponse<List<CredentialResponse>> searchCredentials(@RequestParam String keyword) {
        List<CredentialResponse> list = credentialService.searchCredentials(keyword);
        return new ApiResponse<>(true, "Search Completed", list);
    }

    @PatchMapping("/{id}/favorite")
public ApiResponse<Boolean> toggleFavorite(
        @PathVariable Integer id,
        Authentication authentication) {
    String email = authentication.getName();
    boolean status = credentialService.toggleFavorite(id, email);
    return new ApiResponse<>(true, status ? "Added to favorites" : "Removed from favorites", status);
}

}