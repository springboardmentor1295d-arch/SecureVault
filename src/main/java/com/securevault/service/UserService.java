package com.securevault.service;

import com.securevault.dto.LoginRequest;
import com.securevault.dto.RegisterRequest;
import com.securevault.dto.UserResponse;
import com.securevault.entity.LoginAttempt;
import com.securevault.entity.RiskLevel;
import com.securevault.entity.User;
import com.securevault.exception.DuplicateEmailException;
import com.securevault.exception.InvalidCredentialsException;
import com.securevault.repository.LoginAttemptRepository;
import com.securevault.repository.UserRepository;

import lombok.extern.slf4j.Slf4j;

import org.springframework.cache.annotation.Cacheable;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Slf4j
@Service
public class UserService {

    private final UserRepository userRepository;
    private final LoginAttemptRepository loginAttemptRepository;
    private final JwtService jwtService;
    private final BCryptPasswordEncoder passwordEncoder;
    private final SecurityAlertService securityAlertService;
    private final AuditLogService auditLogService;
    private final MfaService mfaService;

    public UserService(
            UserRepository userRepository,
            LoginAttemptRepository loginAttemptRepository,
            JwtService jwtService,
            SecurityAlertService securityAlertService,
            AuditLogService auditLogService,
            MfaService mfaService) {

        this.userRepository = userRepository;
        this.loginAttemptRepository = loginAttemptRepository;
        this.jwtService = jwtService;
        this.securityAlertService = securityAlertService;
        this.auditLogService = auditLogService;
        this.mfaService = mfaService;

        this.passwordEncoder = new BCryptPasswordEncoder();
    }

    public String register(RegisterRequest request) {

        if (userRepository.findByEmail(request.getEmail()).isPresent()) {

            log.warn(
                    "Registration failed. Email already exists: {}",
                    request.getEmail()
            );

            throw new DuplicateEmailException(
                    "Email already registered"
            );
        }

        User user = new User();

        user.setName(request.getName());
        user.setEmail(request.getEmail());

        String hashedPassword =
                passwordEncoder.encode(request.getPassword());

        user.setPassword(hashedPassword);

        userRepository.save(user);

        log.info(
                "User registered successfully with email: {}",
                user.getEmail()
        );

        return "Registration Successful";
    }

    // Get User Entity by Email
    @Cacheable(
            value = "userEntities",
            key = "#email"
    )
    public User getUserByEmail(String email) {

        log.debug(
                "Fetching user from database: {}",
                email
        );

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));
    }

    // Login with Security Monitoring
    public String login(
            LoginRequest request,
            String ipAddress,
            String userAgent) {

        String email = request.getEmail();

        User user = userRepository.findByEmail(email)
                .orElse(null);

        /*
         * User does not exist.
         * We still record the authentication attempt.
         */
        if (user == null) {

            saveLoginAttempt(
                    null,
                    email,
                    ipAddress,
                    userAgent,
                    false,
                    "INVALID_EMAIL",
                    RiskLevel.MEDIUM
            );

            log.warn(
                    "Login failed for email: {}",
                    email
            );

            throw new InvalidCredentialsException(
                    "Invalid email or password"
            );
        }

        /*
         * User exists but password is incorrect.
         */
        if (!passwordEncoder.matches(
                request.getPassword(),
                user.getPassword())) {

            long failedAttempts =
                    loginAttemptRepository
                            .countByEmailAndSuccessFalseAndTimestampAfter(
                                    email,
                                    LocalDateTime.now().minusMinutes(15)
                            );

            RiskLevel riskLevel =
                    determineRiskLevel(failedAttempts + 1);

            saveLoginAttempt(
                    user.getId(),
                    email,
                    ipAddress,
                    userAgent,
                    false,
                    "INVALID_PASSWORD",
                    riskLevel
            );

            log.warn(
                    "Login failed for email: {}. Risk level: {}",
                    email,
                    riskLevel
            );

            if (riskLevel == RiskLevel.HIGH) {

                securityAlertService.generateLoginAlert(
                        user.getId(),
                        email,
                        "REPEATED_LOGIN_FAILURE",
                        "Multiple failed login attempts detected.",
                        RiskLevel.HIGH
                );
            }

            throw new InvalidCredentialsException(
                    "Invalid email or password"
            );
        }

        /*
         * Password is correct. If MFA is enabled, do not issue a JWT and do not
         * record this as a completed successful login yet. The controller will
         * create the short-lived MFA challenge and JWT is issued only after OTP
         * verification.
         */
        if (user.isMfaEnabled()) {
            return null;
        }

        /*
         * Successful login.
         * Check whether this is a new device.
         */
        boolean newDevice =
                isNewDevice(email, userAgent);

        RiskLevel riskLevel =
                newDevice
                        ? RiskLevel.MEDIUM
                        : RiskLevel.LOW;

        saveLoginAttempt(
                user.getId(),
                email,
                ipAddress,
                userAgent,
                true,
                null,
                riskLevel
        );

        if (newDevice) {

            securityAlertService.generateLoginAlert(
                    user.getId(),
                    email,
                    "NEW_DEVICE_LOGIN",
                    "Login detected from a new device.",
                    RiskLevel.MEDIUM
            );

            log.warn(
                    "New device detected for user: {}",
                    email
            );
        }

        auditLogService.saveAudit(
                "LOGIN",
                "User",
                user.getId(),
                email
        );

        log.info(
                "User logged in successfully: {}. Risk level: {}",
                user.getEmail(),
                riskLevel
        );

        return jwtService.generateToken(
                user.getEmail()
        );
    }

    /**
     * Save every authentication attempt.
     */
    private void saveLoginAttempt(
            Long userId,
            String email,
            String ipAddress,
            String userAgent,
            boolean success,
            String failureReason,
            RiskLevel riskLevel) {

        LoginAttempt loginAttempt = new LoginAttempt();

        loginAttempt.setUserId(userId);
        loginAttempt.setEmail(email);
        loginAttempt.setIpAddress(ipAddress);
        loginAttempt.setUserAgent(userAgent);
        loginAttempt.setSuccess(success);
        loginAttempt.setFailureReason(failureReason);
        loginAttempt.setRiskLevel(riskLevel);
        loginAttempt.setTimestamp(LocalDateTime.now());

        loginAttemptRepository.save(loginAttempt);
    }

    /**
     * Determine risk based on failed login attempts
     * within the last 15 minutes.
     */
    private RiskLevel determineRiskLevel(
            long failedAttempts) {

        if (failedAttempts >= 5) {
            return RiskLevel.HIGH;
        }

        if (failedAttempts >= 3) {
            return RiskLevel.MEDIUM;
        }

        return RiskLevel.LOW;
    }

    /**
     * Detect whether the current login is coming
     * from a previously unseen User-Agent/device.
     */
    private boolean isNewDevice(
            String email,
            String currentUserAgent) {

        if (currentUserAgent == null ||
                currentUserAgent.isBlank()) {

            return false;
        }

        return loginAttemptRepository
                .findTop10ByEmailAndSuccessTrueOrderByTimestampDesc(
                        email
                )
                .stream()
                .filter(login ->
                        login.getUserAgent() != null &&
                                !login.getUserAgent().isBlank()
                )
                .noneMatch(login ->
                        currentUserAgent.equals(
                                login.getUserAgent()
                        )
                );
    }

    // Get User Profile
    @Cacheable(
            value = "users",
            key = "#email"
    )
    public UserResponse getUserProfile(String email) {

        log.debug(
                "Fetching user profile from database: {}",
                email
        );

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail()
        );
    }

    public void logout(String email) {

        User user = getUserByEmail(email);

        auditLogService.saveAudit(
                "LOGOUT",
                "User",
                user.getId(),
                email
        );

        log.info(
                "User logged out successfully: {}",
                email
        );
    }
    public String createMfaChallenge(String email) {
        User user = getUserByEmail(email);
        if (!user.isMfaEnabled()) {
            throw new IllegalStateException("MFA is not enabled for this account");
        }
        return mfaService.createChallenge(email);
    }

    public String verifyMfaChallenge(String challengeId, String code) {
        return mfaService.verifyChallenge(challengeId, code);
    }

    public boolean isMfaEnabled(String email) {
        return getUserByEmail(email).isMfaEnabled();
    }

    public void setMfaEnabled(String email, boolean enabled) {
        User user = getUserByEmail(email);
        user.setMfaEnabled(enabled);
        userRepository.save(user);
        auditLogService.saveAudit(
                enabled ? "MFA_ENABLED" : "MFA_DISABLED",
                "User",
                user.getId(),
                email
        );
    }

}