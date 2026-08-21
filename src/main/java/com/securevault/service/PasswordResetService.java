package com.securevault.service;

import com.securevault.entity.User;
import com.securevault.repository.UserRepository;

import lombok.extern.slf4j.Slf4j;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Duration;
import java.util.Base64;

@Slf4j
@Service
public class PasswordResetService {

    private static final String RESET_PREFIX =
            "password-reset:";

    private static final Duration TOKEN_EXPIRATION =
            Duration.ofMinutes(15);

    private final UserRepository userRepository;
    private final StringRedisTemplate redisTemplate;
    private final BCryptPasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final AuditLogService auditLogService;

    private final SecureRandom secureRandom =
            new SecureRandom();

    public PasswordResetService(
            UserRepository userRepository,
            StringRedisTemplate redisTemplate,
            EmailService emailService,
            AuditLogService auditLogService) {

        this.userRepository = userRepository;
        this.redisTemplate = redisTemplate;
        this.emailService = emailService;
        this.auditLogService = auditLogService;

        this.passwordEncoder =
                new BCryptPasswordEncoder();
    }

    public void requestPasswordReset(String email) {

        /*
         * Always return the same response to the controller.
         * This prevents email enumeration.
         */
        User user = userRepository
                .findByEmail(email)
                .orElse(null);

        if (user == null) {
            log.info(
                    "Password reset requested for unknown email: {}",
                    email
            );
            return;
        }

        byte[] randomBytes = new byte[32];

        secureRandom.nextBytes(randomBytes);

        String token =
                Base64.getUrlEncoder()
                        .withoutPadding()
                        .encodeToString(randomBytes);

        String redisKey =
                RESET_PREFIX + token;

        redisTemplate.opsForValue().set(
                redisKey,
                user.getEmail(),
                TOKEN_EXPIRATION
        );

        emailService.sendPasswordResetEmail(
                user.getEmail(),
                token
        );

        log.info(
                "Password reset token generated for user: {}",
                user.getEmail()
        );
    }

    public void resetPassword(
            String token,
            String newPassword) {

        String redisKey =
                RESET_PREFIX + token;

        String email =
                redisTemplate.opsForValue().get(redisKey);

        if (email == null) {

            throw new IllegalArgumentException(
                    "Invalid or expired password reset token"
            );
        }

        User user =
                userRepository.findByEmail(email)
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Invalid password reset request"
                                ));

        String encodedPassword =
                passwordEncoder.encode(newPassword);

        user.setPassword(encodedPassword);

        userRepository.save(user);

        /*
         * Token is single-use.
         */
        redisTemplate.delete(redisKey);

        auditLogService.saveAudit(
                "PASSWORD_RESET",
                "User",
                user.getId(),
                user.getEmail()
        );

        log.info(
                "Password reset successfully for user: {}",
                user.getEmail()
        );
    }
}