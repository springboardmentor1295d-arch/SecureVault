package com.securevault.util;

import javax.crypto.Cipher;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.util.Base64;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;

public class AESUtil {

    private static final String TRANSFORMATION = "AES/GCM/NoPadding";
    private static final int IV_LENGTH = 12;
    private static final int TAG_LENGTH = 128;

    private static SecretKey getKey() {
        String encodedKey = System.getenv("VAULT_AES_KEY");
        if (encodedKey == null || encodedKey.isBlank()) {
            throw new IllegalStateException("VAULT_AES_KEY must be set to a Base64-encoded AES key");
        }
        byte[] keyBytes = Base64.getDecoder().decode(encodedKey);
        if (keyBytes.length != 16 && keyBytes.length != 24 && keyBytes.length != 32) {
            throw new IllegalStateException("VAULT_AES_KEY must decode to 16, 24, or 32 bytes");
        }
        return new SecretKeySpec(keyBytes, "AES");
    }

    public static String encrypt(String password) {

        try {
            byte[] iv = new byte[IV_LENGTH];
            new SecureRandom().nextBytes(iv);
            Cipher cipher = Cipher.getInstance(TRANSFORMATION);
            cipher.init(Cipher.ENCRYPT_MODE, getKey(), new GCMParameterSpec(TAG_LENGTH, iv));

            byte[] encryptedPassword =
                    cipher.doFinal(password.getBytes(StandardCharsets.UTF_8));

            return Base64.getEncoder().encodeToString(iv) + ":"
                    + Base64.getEncoder().encodeToString(encryptedPassword);

        } catch (Exception e) {
            throw new RuntimeException("Encryption failed");
        }
    }

    public static String decrypt(String encryptedPassword) {

        try {
            String[] parts = encryptedPassword.split(":", 2);
            if (parts.length != 2) {
                throw new IllegalArgumentException("Unsupported encrypted credential format");
            }
            byte[] iv = Base64.getDecoder().decode(parts[0]);
            byte[] decodedPassword = Base64.getDecoder().decode(parts[1]);
            Cipher cipher = Cipher.getInstance(TRANSFORMATION);
            cipher.init(Cipher.DECRYPT_MODE, getKey(), new GCMParameterSpec(TAG_LENGTH, iv));

            byte[] originalPassword =
                    cipher.doFinal(decodedPassword);

            return new String(originalPassword, StandardCharsets.UTF_8);

        } catch (Exception e) {
            throw new RuntimeException("Decryption failed");
        }
    }
}
