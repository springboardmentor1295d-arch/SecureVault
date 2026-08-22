package com.securevault.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Date;

@Service
public class JwtService {

    private final String secretKey;

    // 24 hours
    private static final long EXPIRATION_TIME =
            1000L * 60 * 60 * 24;

    public JwtService(@Value("${jwt.secret}") String secretKey) {
        this.secretKey = secretKey;
    }

    private Key getSignKey() {
        return Keys.hmacShaKeyFor(
                secretKey.getBytes(StandardCharsets.UTF_8)
        );
    }

    // =========================
    // Generate JWT
    // =========================
    public String generateToken(String email) {

        return Jwts.builder()
                .setSubject(email.trim())
                .setIssuedAt(new Date())
                .setExpiration(
                        new Date(
                                System.currentTimeMillis()
                                        + EXPIRATION_TIME
                        )
                )
                .signWith(
                        getSignKey(),
                        SignatureAlgorithm.HS256
                )
                .compact();
    }

    // =========================
    // Extract Username / Email
    // =========================
    public String extractUsername(String token) {
        return extractClaims(token).getSubject();
    }

    // =========================
    // Extract Claims
    // =========================
    private Claims extractClaims(String token) {

        return Jwts.parserBuilder()
                .setSigningKey(getSignKey())
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    // =========================
    // Check Expiration
    // =========================
    public boolean isTokenExpired(String token) {

        return extractClaims(token)
                .getExpiration()
                .before(new Date());
    }

    // =========================
    // Validate JWT
    // =========================
    public boolean validateToken(
            String token,
            String email) {

        try {

            String tokenEmail = extractUsername(token);

            return tokenEmail != null
                    && email != null
                    && tokenEmail.trim()
                            .equalsIgnoreCase(email.trim())
                    && !isTokenExpired(token);

        } catch (Exception e) {

            return false;
        }
    }
}