package com.securevault.controller;

import com.securevault.dto.PasswordHealthReport;
import com.securevault.response.ApiResponse;
import com.securevault.service.PasswordHealthService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/reports")
public class PasswordHealthController {

    private final PasswordHealthService passwordHealthService;

    public PasswordHealthController(
            PasswordHealthService passwordHealthService) {

        this.passwordHealthService = passwordHealthService;
    }

    @GetMapping("/password-health")
    public ResponseEntity<ApiResponse<PasswordHealthReport>>
    getPasswordHealthReport(
            Authentication authentication) {

        String email = authentication.getName();

        PasswordHealthReport report =
                passwordHealthService.generateReport(email);

        ApiResponse<PasswordHealthReport> response =
                new ApiResponse<>(
                        true,
                        "Password health report generated successfully",
                        report
                );

        return ResponseEntity.ok(response);
    }
}