package com.securevault.controller;

import com.securevault.dto.ApiResponse;
import com.securevault.dto.AuditLogResponse;
import com.securevault.service.AuditLogService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/audit")
public class AuditLogController {

    private final AuditLogService auditLogService;

    public AuditLogController(AuditLogService auditLogService) {
        this.auditLogService = auditLogService;
    }

    @GetMapping("/my-logs")
    public ApiResponse<List<AuditLogResponse>> getMyLogs(Authentication authentication) {
        String email = authentication.getName();
        List<AuditLogResponse> logs = auditLogService.getLogsByUserEmail(email);
        return new ApiResponse<>(true, "Audit logs fetched successfully", logs);
    }
}