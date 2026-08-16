package com.securevault.controller;

import com.securevault.dto.SecuritySummary;
import com.securevault.response.ApiResponse;
import com.securevault.service.SecuritySummaryService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reports")
public class SecuritySummaryController {

    private final SecuritySummaryService securitySummaryService;

    public SecuritySummaryController(
            SecuritySummaryService securitySummaryService) {

        this.securitySummaryService = securitySummaryService;
    }

    @GetMapping("/security-summary")
    public ResponseEntity<ApiResponse<SecuritySummary>>
    getSecuritySummary(Authentication authentication) {

        String email = authentication.getName();

        SecuritySummary summary =
                securitySummaryService.generateSummary(email);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Security summary generated successfully",
                        summary
                )
        );
    }
}