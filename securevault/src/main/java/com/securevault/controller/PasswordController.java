package com.securevault.controller;

import com.securevault.dto.ApiResponse;
import com.securevault.dto.PasswordGenerateRequest;
import com.securevault.dto.PasswordGenerateResponse;
import com.securevault.dto.PasswordStrengthRequest;
import com.securevault.dto.PasswordStrengthResponse;
import com.securevault.service.PasswordService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;


@RestController
@RequestMapping("/api/password")
public class PasswordController {

    @Autowired
    private PasswordService passwordService;

    @PostMapping("/strength")
    public ApiResponse<PasswordStrengthResponse> checkStrength(
            @Valid @RequestBody PasswordStrengthRequest request) {

        PasswordStrengthResponse response = passwordService.checkStrength(request);

        return new ApiResponse<>(
                true,
                "Password analyzed successfully",
                response
        );
    }
        @PostMapping("/generate")
    public ApiResponse<PasswordGenerateResponse> generatePassword(
            @Valid @RequestBody PasswordGenerateRequest request) {

        PasswordGenerateResponse response =
                passwordService.generatePassword(request);

        return new ApiResponse<>(
                true,
                "Password generated successfully",
                response
        );
    }
}