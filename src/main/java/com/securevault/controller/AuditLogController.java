package com.securevault.controller;

import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.securevault.entity.AuditLog;
import com.securevault.entity.User;
import com.securevault.service.AuditLogService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/audit-logs")
@RequiredArgsConstructor
public class AuditLogController {

    private final AuditLogService auditLogService;

    @GetMapping
    public List<AuditLog> getMyAuditLogs() {

        Authentication authentication =
                SecurityContextHolder.getContext()
                        .getAuthentication();

        User user =
                (User) authentication.getPrincipal();

        return auditLogService.getMyAuditLogs(user);
    }
}