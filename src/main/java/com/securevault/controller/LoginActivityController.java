package com.securevault.controller;

import com.securevault.dto.LoginActivityReport;
import com.securevault.response.ApiResponse;
import com.securevault.service.LoginActivityService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/reports")
public class LoginActivityController {

    private final LoginActivityService loginActivityService;

    public LoginActivityController(
            LoginActivityService loginActivityService) {

        this.loginActivityService = loginActivityService;
    }

    @GetMapping("/login-activity")
    public ResponseEntity<ApiResponse<LoginActivityReport>>
    getLoginActivityReport(
            Authentication authentication) {

        String email = authentication.getName();

        LoginActivityReport report =
                loginActivityService.generateReport(email);

        ApiResponse<LoginActivityReport> response =
                new ApiResponse<>(
                        true,
                        "Login activity report generated successfully",
                        report
                );

        return ResponseEntity.ok(response);
    }
}