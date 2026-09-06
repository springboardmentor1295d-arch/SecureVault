package com.securevault.service;

import com.securevault.dto.LoginRequest;
import com.securevault.dto.LoginResponse;
import com.securevault.dto.RegisterRequest;
import com.securevault.entity.User;
import com.securevault.exception.InvalidCredentialsException;
import com.securevault.repository.UserRepository;
import com.securevault.security.JwtService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class UserService {

    private static final Logger logger =
            LoggerFactory.getLogger(UserService.class);

    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;
    private final AuditLogService auditLogService;
    private final SecurityMonitoringService securityMonitoringService;

    public UserService(
            UserRepository userRepository,
            JwtService jwtService,
            PasswordEncoder passwordEncoder,
            SecurityMonitoringService securityMonitoringService,
            AuditLogService auditLogService) {

        this.userRepository = userRepository;
        this.jwtService = jwtService;
        this.passwordEncoder = passwordEncoder;
        this.auditLogService = auditLogService;
        this.securityMonitoringService = securityMonitoringService;
    }

    // =========================
    // REGISTER
    // =========================

    public String registerUser(RegisterRequest request) {

        Optional<User> existingUser =
                userRepository.findByEmail(request.getEmail());

        if (existingUser.isPresent()) {

            logger.warn(
                    "Registration failed: email already registered"
            );

            return "Email already registered!";
        }

        User user = new User();

        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());

        String hashedPassword =
                passwordEncoder.encode(request.getPassword());

        user.setPasswordHash(hashedPassword);
        user.setMasterKeyHash(hashedPassword);
        user.setStatus("Active");

        userRepository.save(user);

        logger.info(
                "User registered successfully. UserId={}",
                user.getUserId()
        );

        return "User Registered Successfully";
    }

    // =========================
    // LOGIN
    // =========================

    public LoginResponse login(
        LoginRequest request,
        String ipAddress,
        String deviceInfo) {

    Optional<User> optionalUser =
            userRepository.findByEmail(request.getEmail());

    // User not found
    if (optionalUser.isEmpty()) {

        logger.warn(
                "Login failed: user not found, Email={}",
                request.getEmail()
        );

       auditLogService.log(
        "LOGIN_FAILED",
        "User",
        null,
        request.getEmail(),
        ipAddress,
        deviceInfo,
        "FAILED",
        "MEDIUM"
    );

        throw new RuntimeException("Invalid Email");
    }

    User user = optionalUser.get();

    // Wrong password
  // Wrong password
if (!passwordEncoder.matches(
        request.getPassword(),
        user.getPasswordHash())) {

    logger.warn(
            "Login failed: invalid credentials for UserId={}",
            user.getUserId()
    );

    auditLogService.log(
            "LOGIN_FAILED",
            "User",
            user.getUserId(),
            user.getEmail(),
            ipAddress,
            deviceInfo,
            "FAILED",
            "MEDIUM"
    );

    auditLogService.handleFailedLogin(
            user.getUserId(),
            user.getEmail(),
            ipAddress,
            deviceInfo
    );

    throw new InvalidCredentialsException("Invalid Password");
}

    // Successful login
   securityMonitoringService.recordSuccessfulLogin(
        user.getEmail(),
        user.getUserId(),
        ipAddress,
        deviceInfo
    );

    String token =
            jwtService.generateToken(user.getEmail());


            long failedAttempts =
        auditLogService.countFailedLogins(request.getEmail());

boolean newDevice =
        auditLogService.isNewDevice(
                request.getEmail(),
                deviceInfo
        );

String riskLevel =
        auditLogService.calculateRiskLevel(
                failedAttempts,
                newDevice
        );

    logger.info(
            "Login successful. UserId={}, IP={}, Device={}",
            user.getUserId(),
            ipAddress,
            deviceInfo
    );

    return new LoginResponse(token);
}

    // =========================
    // USER PROFILE
    // =========================

    @Cacheable(
            value = "userProfile",
            key = "#userId"
    )
    public User getUserProfile(Integer userId) {

        logger.info(
                "Fetching user profile from database. UserId={}",
                userId
        );
        

        return userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("User not found!")
                );
    }

    public void logout(Integer userId, String ipAddress, String deviceInfo) {

    User user = userRepository.findById(userId)
            .orElseThrow(() ->
                    new RuntimeException("User not found!")
            );

    auditLogService.log(
            "LOGOUT",
            "User",
            user.getUserId(),
            user.getEmail(),
            ipAddress,
            deviceInfo,
            "SUCCESS",
            "LOW"
    );

    logger.info(
            "Logout successful. UserId={}",
            user.getUserId()
    );
}
}