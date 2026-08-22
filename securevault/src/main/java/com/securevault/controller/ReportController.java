package com.securevault.controller;

import com.securevault.entity.AuditLog;
import com.securevault.service.ReportService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/login-activity")
    public List<AuditLog> loginActivity() {
        return reportService.getLoginActivity();
    }

    @GetMapping("/failed-logins")
    public List<AuditLog> failedLogins() {
        return reportService.getFailedLogins();
    }

    @GetMapping("/security-summary")
    public Map<String, Object> securitySummary() {
        return reportService.getSecuritySummary();
    }

    @GetMapping("/password-health")
    public Map<String, Object> passwordHealth() {
        return reportService.getPasswordHealthReport();
    }
}