package com.securevault.service;

import lombok.extern.slf4j.Slf4j;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    @Value("${spring.mail.username}")
    private String senderEmail;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendMfaCodeEmail(
            String recipient,
            String code) {

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(senderEmail);
        message.setTo(recipient);
        message.setSubject("SecureVault MFA Verification Code");
        message.setText(
                "Your SecureVault verification code is: " + code + "\n\n" +
                "This code expires in 5 minutes.\n" +
                "If you did not attempt to sign in, secure your account immediately.\n\n" +
                "SecureVault"
        );

        mailSender.send(message);
        log.info("MFA verification email sent to: {}", recipient);
    }

    public void sendPasswordResetEmail(
            String recipient,
            String token) {

        String resetLink =
                frontendUrl +
                        "/reset-password?token=" +
                        token;

        SimpleMailMessage message =
                new SimpleMailMessage();

        message.setFrom(senderEmail);
        message.setTo(recipient);
        message.setSubject(
                "SecureVault Password Reset"
        );

        message.setText(
                "Hello,\n\n" +
                        "We received a request to reset your SecureVault password.\n\n" +
                        "Click the link below to reset your password:\n\n" +
                        resetLink +
                        "\n\n" +
                        "This link will expire in 15 minutes.\n\n" +
                        "If you did not request a password reset, " +
                        "you can safely ignore this email.\n\n" +
                        "SecureVault"
        );

        mailSender.send(message);

        log.info(
                "Password reset email sent to: {}",
                recipient
        );
    }
}