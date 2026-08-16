package com.securevault.controller;

import com.securevault.dto.PasswordGeneratorRequest;
import com.securevault.dto.PasswordGeneratorResponse;
import com.securevault.dto.PasswordStrengthRequest;
import com.securevault.dto.PasswordStrengthResponse;
import com.securevault.response.ApiResponse;
import com.securevault.service.PasswordGeneratorService;
import com.securevault.service.PasswordStrengthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/password")
public class PasswordController {

    private final PasswordStrengthService passwordStrengthService;
    private final PasswordGeneratorService passwordGeneratorService;

    public PasswordController(
            PasswordStrengthService passwordStrengthService,
            PasswordGeneratorService passwordGeneratorService) {

        this.passwordStrengthService = passwordStrengthService;
        this.passwordGeneratorService = passwordGeneratorService;
    }

    @PostMapping("/strength")
    public ResponseEntity<ApiResponse<PasswordStrengthResponse>> analyzePassword(
            @Valid @RequestBody PasswordStrengthRequest request) {

        PasswordStrengthResponse response =
                passwordStrengthService.analyze(request.getPassword());

        ApiResponse<PasswordStrengthResponse> apiResponse =
                new ApiResponse<>(
                        true,
                        "Password analyzed successfully",
                        response
                );

        return ResponseEntity.ok(apiResponse);
    }

    @PostMapping("/generate")
    public ResponseEntity<ApiResponse<PasswordGeneratorResponse>> generatePassword(
            @Valid @RequestBody PasswordGeneratorRequest request) {

        PasswordGeneratorResponse response =
                passwordGeneratorService.generatePassword(request);

        ApiResponse<PasswordGeneratorResponse> apiResponse =
                new ApiResponse<>(
                        true,
                        "Password generated successfully",
                        response
                );

        return ResponseEntity.ok(apiResponse);
    }
}