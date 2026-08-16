package com.securevault.controller;

import com.securevault.dto.LoginRequest;
import com.securevault.dto.LoginResponse;
import com.securevault.dto.RegisterRequest;
import com.securevault.dto.UserResponse;
import com.securevault.response.ApiResponse;
import com.securevault.service.UserService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

import com.securevault.dto.ForgotPasswordRequest;
import com.securevault.dto.MfaVerifyRequest;
import com.securevault.dto.ResetPasswordRequest;
import com.securevault.service.PasswordResetService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;
    private final PasswordResetService passwordResetService;

    public AuthController(UserService userService,
                          PasswordResetService passwordResetService) {
        this.userService = userService;
        this.passwordResetService = passwordResetService;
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
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest) {

        String ipAddress = httpRequest.getRemoteAddr();

        String userAgent = httpRequest.getHeader("User-Agent");

        String token = userService.login(
                request,
                ipAddress,
                userAgent
        );

        // If MFA is enabled, the password check has succeeded but JWT issuance
        // is intentionally delayed until OTP verification.
        if (token == null && userService.isMfaEnabled(request.getEmail())) {
            String challengeId = userService.createMfaChallenge(request.getEmail());
            LoginResponse loginResponse = new LoginResponse(null, true, challengeId);
            return ResponseEntity.ok(new ApiResponse<>(
                    true,
                    "MFA verification required",
                    loginResponse
            ));
        }

        LoginResponse loginResponse = new LoginResponse(token);

        ApiResponse<LoginResponse> apiResponse = new ApiResponse<>(
                true,
                "Login Successful",
                loginResponse
        );

        return ResponseEntity.ok(apiResponse);
    }

    @PostMapping("/mfa/verify")
    public ResponseEntity<ApiResponse<LoginResponse>> verifyMfa(
            @Valid @RequestBody MfaVerifyRequest request) {

        String token = userService.verifyMfaChallenge(
                request.getChallengeId(),
                request.getCode()
        );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "MFA verification successful",
                        new LoginResponse(token)
                )
        );
    }

    @GetMapping("/mfa/status")
    public ResponseEntity<ApiResponse<Boolean>> mfaStatus(Authentication authentication) {
        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "MFA status fetched successfully",
                        userService.isMfaEnabled(authentication.getName())
                )
        );
    }

    @PostMapping("/mfa/enable")
    public ResponseEntity<ApiResponse<String>> enableMfa(Authentication authentication) {
        userService.setMfaEnabled(authentication.getName(), true);
        return ResponseEntity.ok(new ApiResponse<>(true, "MFA enabled successfully", null));
    }

    @PostMapping("/mfa/disable")
    public ResponseEntity<ApiResponse<String>> disableMfa(Authentication authentication) {
        userService.setMfaEnabled(authentication.getName(), false);
        return ResponseEntity.ok(new ApiResponse<>(true, "MFA disabled successfully", null));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<ApiResponse<String>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request) {

        passwordResetService.requestPasswordReset(
                request.getEmail()
        );

        /*
         * Do not reveal whether the email exists.
         */
        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "If the email is registered, a password reset link has been sent.",
                        null
                )
        );
    }

    @PostMapping("/reset-password")
    public ResponseEntity<ApiResponse<String>> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request) {

        passwordResetService.resetPassword(
                request.getToken(),
                request.getNewPassword()
        );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Password reset successful. You can now login.",
                        null
                )
        );
    }

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<UserResponse>> getProfile(
            Authentication authentication) {

        String email = authentication.getName();

        UserResponse userProfile =
                userService.getUserProfile(email);

        ApiResponse<UserResponse> apiResponse = new ApiResponse<>(
                true,
                "Profile fetched successfully",
                userProfile
        );

        return ResponseEntity.ok(apiResponse);
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<String>> logout(
            Authentication authentication) {

        String email = authentication.getName();

        userService.logout(email);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Logout successful",
                        null
                )
        );
    }
}