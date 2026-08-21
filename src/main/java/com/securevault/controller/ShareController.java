package com.securevault.controller;

import com.securevault.dto.ShareRequest;
import com.securevault.service.CredentialShareService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.securevault.dto.SharedCredentialResponse;
import java.util.List;
import com.securevault.dto.UpdateShareRequest;
import com.securevault.dto.ShareResponse;

@RestController
@RequestMapping("/api/share")
public class ShareController {

    private final CredentialShareService credentialShareService;

    public ShareController(CredentialShareService credentialShareService) {
        this.credentialShareService = credentialShareService;
    }

    @PostMapping
    public String shareCredential(
            @Valid @RequestBody ShareRequest request,
            Authentication authentication) {

        credentialShareService.shareCredential(
                request,
                authentication.getName());

        return "Credential shared successfully";
    }

    @GetMapping("/received")
    public List<SharedCredentialResponse> getReceivedCredentials(
            Authentication authentication) {

        return credentialShareService.getReceivedCredentials(
                authentication.getName());
    }

    @GetMapping("/sent")
    public List<ShareResponse> getSentShares(
            Authentication authentication) {

        return credentialShareService.getSentShares(
                authentication.getName());
    }

    @PutMapping("/{shareId}")
    public String updatePermission(
            @PathVariable Long shareId,
            @RequestBody UpdateShareRequest request,
            Authentication authentication) {

        credentialShareService.updatePermission(
                shareId,
                request,
                authentication.getName());

        return "Permission updated successfully";
    }

    @DeleteMapping("/{shareId}")
    public String revokeShare(
            @PathVariable Long shareId,
            Authentication authentication) {

        credentialShareService.revokeShare(
                shareId,
                authentication.getName());

        return "Credential sharing revoked successfully";
    }

}