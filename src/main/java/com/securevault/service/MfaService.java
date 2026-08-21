package com.securevault.service;

import com.securevault.entity.User;
import com.securevault.repository.UserRepository;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Duration;
import java.util.UUID;

@Service
public class MfaService {

    private static final String PREFIX = "mfa-challenge:";
    private static final Duration EXPIRATION = Duration.ofMinutes(5);
    private static final int MAX_ATTEMPTS = 5;

    private final StringRedisTemplate redisTemplate;
    private final UserRepository userRepository;
    private final EmailService emailService;
    private final JwtService jwtService;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
    private final SecureRandom secureRandom = new SecureRandom();

    public MfaService(
            StringRedisTemplate redisTemplate,
            UserRepository userRepository,
            EmailService emailService,
            JwtService jwtService) {
        this.redisTemplate = redisTemplate;
        this.userRepository = userRepository;
        this.emailService = emailService;
        this.jwtService = jwtService;
    }

    public String createChallenge(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        String challengeId = UUID.randomUUID().toString();
        String code = String.format("%06d", secureRandom.nextInt(1_000_000));
        String storedValue = email + "|" + passwordEncoder.encode(code) + "|0";

        redisTemplate.opsForValue().set(
                PREFIX + challengeId,
                storedValue,
                EXPIRATION
        );

        emailService.sendMfaCodeEmail(user.getEmail(), code);
        return challengeId;
    }

    public String verifyChallenge(String challengeId, String code) {
        String key = PREFIX + challengeId;
        String stored = redisTemplate.opsForValue().get(key);

        if (stored == null) {
            throw new IllegalArgumentException("Invalid or expired MFA challenge");
        }

        String[] parts = stored.split("\\|", 3);
        if (parts.length != 3) {
            redisTemplate.delete(key);
            throw new IllegalArgumentException("Invalid MFA challenge");
        }

        int attempts = Integer.parseInt(parts[2]);
        if (attempts >= MAX_ATTEMPTS) {
            redisTemplate.delete(key);
            throw new IllegalArgumentException("Too many invalid MFA attempts");
        }

        if (!passwordEncoder.matches(code, parts[1])) {
            String updated = parts[0] + "|" + parts[1] + "|" + (attempts + 1);
            redisTemplate.opsForValue().set(key, updated, EXPIRATION);
            throw new IllegalArgumentException("Invalid MFA code");
        }

        redisTemplate.delete(key);
        return jwtService.generateToken(parts[0]);
    }
}
