package com.securevault.service;

import com.securevault.dto.PasswordStrengthResponse;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class PasswordStrengthService {

    private static final String[] COMMON_WORDS = {
            "password",
            "admin",
            "welcome",
            "qwerty",
            "letmein",
            "abc123",
            "123456",
            "iloveyou"
    };

    public PasswordStrengthResponse analyze(String password) {

        int score = 0;
        List<String> feedback = new ArrayList<>();

        // Length
        if (password.length() >= 16) {
            score++;
        } else {
            feedback.add("Increase length to at least 16 characters.");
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
        if (password.matches(".*[^A-Za-z0-9].*")) {
            score++;
        } else {
            feedback.add("Add at least one special character.");
        }

        // Consecutive Repeated Characters
        if (hasRepeatedCharacters(password)) {
            feedback.add("Avoid consecutive repeated characters.");
            score--;
        }

        // Sequential Pattern
        if (hasSequentialPattern(password)) {
            feedback.add("Avoid sequential patterns like 1234 or abcd.");
            score--;
        }

        // Dictionary Words
        if (containsDictionaryWord(password)) {
            feedback.add("Avoid common dictionary words.");
            score--;
        }

        if (score < 0) {
            score = 0;
        }

        String strength;

        if (score <= 2) {
            strength = "Weak";
        } else if (score <= 4) {
            strength = "Medium";
        } else if (score <= 6) {
            strength = "Strong";
        } else {
            strength = "Very Strong";
        }

        return new PasswordStrengthResponse(score, strength, feedback);
    }

    private boolean hasRepeatedCharacters(String password) {

        for (int i = 1; i < password.length(); i++) {

            if (password.charAt(i) == password.charAt(i - 1)) {
                return true;
            }

        }

        return false;
    }

    private boolean hasSequentialPattern(String password) {

        String lower = password.toLowerCase();

        String[] patterns = {
                "0123",
                "1234",
                "2345",
                "3456",
                "4567",
                "5678",
                "6789",
                "abcd",
                "bcde",
                "cdef",
                "defg",
                "efgh",
                "fghi",
                "ghij",
                "hijk",
                "ijkl",
                "jklm",
                "klmn",
                "lmno",
                "mnop",
                "nopq",
                "opqr",
                "pqrs",
                "qrst",
                "rstu",
                "stuv",
                "tuvw",
                "uvwx",
                "vwxy",
                "wxyz"
        };

        for (String pattern : patterns) {

            if (lower.contains(pattern)) {
                return true;
            }

        }

        return false;
    }

    private boolean containsDictionaryWord(String password) {

        String lower = password.toLowerCase();

        for (String word : COMMON_WORDS) {

            if (lower.contains(word)) {
                return true;
            }

        }

        return false;
    }
}