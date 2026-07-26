package com.securevault.controller;

import com.securevault.dto.LoginRequest;
import com.securevault.dto.LoginResponse;
import com.securevault.dto.RegisterRequest;
import com.securevault.response.ApiResponse;
import com.securevault.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<String>> register(
            @Valid @RequestBody RegisterRequest request) {

        String response = userService.register(request);

        ApiResponse<String> apiResponse = new ApiResponse<>(
                true,
                response,
                null
        );

        return ResponseEntity.ok(apiResponse);
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(
            @Valid @RequestBody LoginRequest request) {

        String token = userService.login(request);

        LoginResponse loginResponse = new LoginResponse(token);

        ApiResponse<LoginResponse> apiResponse = new ApiResponse<>(
                true,
                "Login Successful",
                loginResponse
        );

        return ResponseEntity.ok(apiResponse);
    }
}