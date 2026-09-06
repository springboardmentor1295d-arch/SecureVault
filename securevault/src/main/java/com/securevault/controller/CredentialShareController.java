package com.securevault.controller;

import com.securevault.dto.ApiResponse;
import com.securevault.dto.CreateShareRequest;
import com.securevault.dto.ShareResponse;
import com.securevault.dto.UpdateShareRequest;
import com.securevault.service.CredentialShareService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/share")
public class CredentialShareController {

    private final CredentialShareService credentialShareService;

    public CredentialShareController(CredentialShareService credentialShareService) {
        this.credentialShareService = credentialShareService;
    }

    // ==========================================
    // 1. SHARE CREDENTIAL
    // ==========================================
    @PostMapping
    public ApiResponse<String> shareCredential(
            @Valid @RequestBody CreateShareRequest request,
            Authentication authentication) {

        String ownerEmail = authentication.getName();
        String message = credentialShareService.shareCredentialByEmail(request, ownerEmail);
        return new ApiResponse<>(true, message, null);
    }

    // ==========================================
    // 2. RECEIVED SHARES (Shared with Me)
    // ==========================================
    @GetMapping("/received")
    public ApiResponse<List<ShareResponse>> getReceivedShares(Authentication authentication) {
        String userEmail = authentication.getName();
        List<ShareResponse> shares = credentialShareService.getReceivedSharesByEmail(userEmail);
        return new ApiResponse<>(true, "Received shares fetched successfully", shares);
    }

    // ==========================================
    // 3. SENT SHARES (Shared by Me)
    // ==========================================
    @GetMapping("/sent")
    public ApiResponse<List<ShareResponse>> getSentShares(Authentication authentication) {
        String ownerEmail = authentication.getName();
        List<ShareResponse> shares = credentialShareService.getSentSharesByEmail(ownerEmail);
        return new ApiResponse<>(true, "Sent shares fetched successfully", shares);
    }

    // ==========================================
    // 4. UPDATE PERMISSION
    // ==========================================
    @PutMapping("/{shareId}")
    public ApiResponse<String> updatePermission(
            @PathVariable Integer shareId,
            @Valid @RequestBody UpdateShareRequest request,
            Authentication authentication) {

        String ownerEmail = authentication.getName();
        String message = credentialShareService.updatePermissionByEmail(shareId, request, ownerEmail);
        return new ApiResponse<>(true, message, null);
    }

    // ==========================================
    // 5. REVOKE SHARE
    // ==========================================
    @DeleteMapping("/{shareId}")
    public ApiResponse<String> revokeShare(
            @PathVariable Integer shareId,
            Authentication authentication) {

        String ownerEmail = authentication.getName();
        String message = credentialShareService.revokeShareByEmail(shareId, ownerEmail);
        return new ApiResponse<>(true, message, null);
    }
}