package com.securevault.service;

import com.securevault.dto.PasswordGeneratorRequest;
import com.securevault.dto.PasswordGeneratorResponse;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;

@Service
public class PasswordGeneratorService {

    private static final String UPPERCASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    private static final String LOWERCASE = "abcdefghijklmnopqrstuvwxyz";
    private static final String NUMBERS = "0123456789";
    private static final String SYMBOLS = "!@#$%^&*()-_=+[]{}<>?/";

    private final SecureRandom secureRandom = new SecureRandom();

    public PasswordGeneratorResponse generatePassword(PasswordGeneratorRequest request) {

        StringBuilder characterPool = new StringBuilder();
        StringBuilder password = new StringBuilder();

        if (Boolean.TRUE.equals(request.getIncludeUppercase())) {
            characterPool.append(UPPERCASE);
            password.append(randomCharacter(UPPERCASE));
        }

        if (Boolean.TRUE.equals(request.getIncludeLowercase())) {
            characterPool.append(LOWERCASE);
            password.append(randomCharacter(LOWERCASE));
        }

        if (Boolean.TRUE.equals(request.getIncludeNumbers())) {
            characterPool.append(NUMBERS);
            password.append(randomCharacter(NUMBERS));
        }

        if (Boolean.TRUE.equals(request.getIncludeSymbols())) {
            characterPool.append(SYMBOLS);
            password.append(randomCharacter(SYMBOLS));
        }

        if (characterPool.isEmpty()) {
            throw new IllegalArgumentException(
                    "At least one character type must be selected.");
        }

        while (password.length() < request.getLength()) {

            int index = secureRandom.nextInt(characterPool.length());

            password.append(characterPool.charAt(index));
        }

        shuffle(password);

        return new PasswordGeneratorResponse(password.toString());
    }

    private char randomCharacter(String characters) {

        int index = secureRandom.nextInt(characters.length());

        return characters.charAt(index);
    }

    private void shuffle(StringBuilder password) {

        for (int i = password.length() - 1; i > 0; i--) {

            int j = secureRandom.nextInt(i + 1);

            char temp = password.charAt(i);

            password.setCharAt(i, password.charAt(j));

            password.setCharAt(j, temp);
        }
    }
}