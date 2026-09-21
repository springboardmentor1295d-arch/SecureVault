package com.securevault.service.impl;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import com.securevault.dto.LoginRequest;
import com.securevault.dto.LoginResponse;
import com.securevault.dto.RegisterRequest;
import com.securevault.dto.RegisterResponse;
import com.securevault.entity.User;
import com.securevault.exception.DuplicateEmailException;
import com.securevault.exception.InvalidCredentialsException;
import com.securevault.exception.UserNotFoundException;
import com.securevault.repository.UserRepository;
import com.securevault.security.JwtUtil;
import com.securevault.service.AuditLogService;
import com.securevault.service.UserService;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import java.time.LocalDateTime;
import com.securevault.repository.AuditLogRepository;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private static final Logger logger =
            LoggerFactory.getLogger(UserServiceImpl.class);

    private final UserRepository userRepository;
    private final AuditLogRepository auditLogRepository;

    private final BCryptPasswordEncoder passwordEncoder =
            new BCryptPasswordEncoder();

    private final JwtUtil jwtUtil;

    private final AuditLogService auditLogService;


    // =========================================================
    // USER REGISTRATION
    // =========================================================

    @Override
    public RegisterResponse registerUser(
            RegisterRequest registerRequest) {

        if (userRepository.existsByEmail(
                registerRequest.getEmail())) {

            logger.warn(
                    "Registration failed - email already exists: {}",
                    registerRequest.getEmail()
            );

            throw new DuplicateEmailException(
                    "Email already exists.");
        }

        User user = new User();

        user.setName(registerRequest.getName());
        user.setEmail(registerRequest.getEmail());

        user.setPassword(
                passwordEncoder.encode(
                        registerRequest.getPassword())
        );

        User savedUser =
                userRepository.save(user);

        logger.info(
                "User registered successfully: {}",
                savedUser.getEmail()
        );

        RegisterResponse response =
                new RegisterResponse();

        response.setUserId(
                savedUser.getUserId());

        response.setName(
                savedUser.getName());

        response.setEmail(
                savedUser.getEmail());

        return response;
    }


    // =========================================================
    // LOGIN
    // =========================================================

    @Override
    public LoginResponse loginUser(
            LoginRequest loginRequest,
            HttpServletRequest request) {

        String ipAddress =
                request.getRemoteAddr();

        String deviceInfo =
                request.getHeader("User-Agent");


        User user =
                userRepository
                        .findByEmail(
                                loginRequest.getEmail())
                        .orElseThrow(() -> {

                            logger.warn(
                                    "Login failed - user not found: {}",
                                    loginRequest.getEmail()
                            );

                            auditLogService.saveAuditLog(
                                    "LOGIN_FAILED",
                                    "AUTHENTICATION",
                                    null,
                                    loginRequest.getEmail(),
                                    ipAddress,
                                    deviceInfo,
                                    "MEDIUM",
                                    "Login failed - user not found"
                            );

                            return new UserNotFoundException(
                                    "User not found");
                        });


        // =====================================================
        // INVALID PASSWORD
        // =====================================================

        if (!passwordEncoder.matches(
                loginRequest.getPassword(),
                user.getPassword())) {

            logger.warn(
                    "Login failed - invalid credentials for: {}",
                    loginRequest.getEmail()
            );

            LocalDateTime timeLimit =
        LocalDateTime.now().minusMinutes(15);

long failedAttempts =
        auditLogRepository
                .countByPerformedByAndActionAndTimestampAfter(
                        loginRequest.getEmail(),
                        "LOGIN_FAILED",
                        timeLimit
                );

String riskLevel =
        failedAttempts >= 2
                ? "HIGH"
                : "MEDIUM";

auditLogService.saveAuditLog(
        "LOGIN_FAILED",
        "AUTHENTICATION",
        null,
        loginRequest.getEmail(),
        ipAddress,
        deviceInfo,
        riskLevel,
        "Login failed - invalid password"
);

            throw new InvalidCredentialsException(
                    "Invalid email or password");
        }


        // =====================================================
        // GENERATE JWT
        // =====================================================

        String token =
                jwtUtil.generateToken(
                        user.getEmail());


        // =====================================================
        // SUCCESSFUL LOGIN
        // =====================================================

        logger.info(
                "Login successful for user: {}",
                user.getEmail()
        );

        auditLogService.saveAuditLog(
                "LOGIN_SUCCESS",
                "AUTHENTICATION",
                user.getUserId(),
                user.getEmail(),
                ipAddress,
                deviceInfo,
                "LOW",
                "Successful login"
        );

        // Never log the JWT token.

        return new LoginResponse(token);
    }


    // =========================================================
    // FIND USER BY EMAIL
    // =========================================================

    @Override
    @Cacheable(
            value = "userProfiles",
            key = "#email")
    public User findByEmail(String email) {

        return userRepository
                .findByEmail(email)
                .orElseThrow(() ->
                        new UserNotFoundException(
                                "User not found"));
    }
}