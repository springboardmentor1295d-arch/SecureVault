package com.securevault.controller;

import com.securevault.service.DashboardService;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;

import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(
            DashboardService dashboardService) {

        this.dashboardService = dashboardService;
    }

    @GetMapping
    public Map<String, Object> getDashboard() {

        return dashboardService.getDashboard();
    }

    @GetMapping("/security-summary")
   public ResponseEntity<Map<String, Object>> getSecuritySummary() {

    return ResponseEntity.ok(
            dashboardService.getSecuritySummary()
    );
 }
}