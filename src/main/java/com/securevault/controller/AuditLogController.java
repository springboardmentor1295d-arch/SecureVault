package com.securevault.controller;

import com.securevault.entity.AuditLog;
import com.securevault.response.ApiResponse;
import com.securevault.service.AuditLogService;
import org.springframework.http.ResponseEntity;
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

    @GetMapping
    public ResponseEntity<ApiResponse<List<AuditLog>>> getAuditHistory(
            Authentication authentication) {

        String email = authentication.getName();

        List<AuditLog> auditLogs =
                auditLogService.getAuditHistory(email);

        ApiResponse<List<AuditLog>> response =
                new ApiResponse<>(
                        true,
                        "Audit history fetched successfully",
                        auditLogs
                );

        return ResponseEntity.ok(response);
    }
}