package com.securevault.service;

import com.securevault.dto.PasswordStrengthRequest;
import com.securevault.dto.PasswordStrengthResponse;
import org.springframework.stereotype.Service;
import com.securevault.dto.PasswordGenerateRequest;
import com.securevault.dto.PasswordGenerateResponse;

import java.security.SecureRandom;

import java.util.ArrayList;
import java.util.List;

@Service
public class PasswordService {

    public PasswordStrengthResponse checkStrength(PasswordStrengthRequest request) {

        String password = request.getPassword();

        int score = 0;

        List<String> feedback = new ArrayList<>();

        // Length
        if (password.length() >= 8) {
            score++;
        } else {
            feedback.add("Password should be at least 8 characters long.");
        }

        // Uppercase
        if (password.matches(".*[A-Z].*")) {
            score++;
        } else {
            feedback.add("Add at least one uppercase letter.");
        }

        // Lowercase
        if (password.matches(".*[a-z].*")) {
            score++;
        } else {
            feedback.add("Add at least one lowercase letter.");
        }

        // Digit
        if (password.matches(".*\\d.*")) {
            score++;
        } else {
            feedback.add("Add at least one number.");
        }

        // Special Character
        if (password.matches(".*[^a-zA-Z0-9].*")) {
            score++;
        } else {
            feedback.add("Add at least one special character.");
        }

        String strength;

        if (score <= 2) {
            strength = "Weak";
        } else if (score <= 4) {
            strength = "Medium";
        } else {
            strength = "Strong";
        }

        if (feedback.isEmpty()) {
            feedback.add("Good password.");
        }

        PasswordStrengthResponse response = new PasswordStrengthResponse();

        response.setScore(score);
        response.setStrength(strength);
        response.setFeedback(feedback);

        return response;
    }
    public PasswordGenerateResponse generatePassword(PasswordGenerateRequest request) {

    String upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    String lower = "abcdefghijklmnopqrstuvwxyz";
    String numbers = "0123456789";
    String symbols = "!@#$%^&*()_+-=[]{}<>?";

    String characters = "";

    if (request.getUppercase()) {
        characters += upper;
    }

    if (request.getLowercase()) {
        characters += lower;
    }

    if (request.getNumbers()) {
        characters += numbers;
    }

    if (request.getSymbols()) {
        characters += symbols;
    }

    if (characters.isEmpty()) {
        throw new IllegalArgumentException(
                "Select at least one character type.");
    }

    SecureRandom random = new SecureRandom();

    StringBuilder password = new StringBuilder();

    for (int i = 0; i < request.getLength(); i++) {

        int index = random.nextInt(characters.length());

        password.append(characters.charAt(index));
    }

    PasswordGenerateResponse response = new PasswordGenerateResponse();
    response.setPassword(password.toString());

    return response;
}
}