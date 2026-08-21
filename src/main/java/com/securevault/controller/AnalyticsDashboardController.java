package com.securevault.controller;

import com.securevault.dto.AnalyticsDashboard;
import com.securevault.response.ApiResponse;
import com.securevault.service.AnalyticsDashboardService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsDashboardController {

    private final AnalyticsDashboardService analyticsDashboardService;

    public AnalyticsDashboardController(
            AnalyticsDashboardService analyticsDashboardService) {

        this.analyticsDashboardService = analyticsDashboardService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<AnalyticsDashboard>>
    getDashboard(Authentication authentication) {

        String email = authentication.getName();

        AnalyticsDashboard dashboard =
                analyticsDashboardService.getDashboard(email);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Analytics dashboard fetched successfully",
                        dashboard
                )
        );
    }
}