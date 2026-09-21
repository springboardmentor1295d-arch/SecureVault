package com.securevault.security;

import java.nio.charset.StandardCharsets;
import java.util.Base64;

import javax.crypto.Cipher;
import javax.crypto.spec.SecretKeySpec;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class AESUtil {

    private static final Logger logger =
            LoggerFactory.getLogger(AESUtil.class);

    private final String secretKey;

    public AESUtil(@Value("${aes.key}") String secretKey) {
        this.secretKey = secretKey;
    }

    public String encrypt(String data) {
        try {
            SecretKeySpec key =
                    new SecretKeySpec(
                            secretKey.getBytes(StandardCharsets.UTF_8),
                            "AES"
                    );

            Cipher cipher = Cipher.getInstance("AES");

            cipher.init(Cipher.ENCRYPT_MODE, key);

            byte[] encryptedData = cipher.doFinal(
                    data.getBytes(StandardCharsets.UTF_8)
            );

            return Base64.getEncoder()
                    .encodeToString(encryptedData);

        } catch (Exception e) {
            logger.error("AES encryption failed", e);
            throw new RuntimeException("Encryption failed");
        }
    }

    public String decrypt(String encryptedData) {
        try {
            SecretKeySpec key =
                    new SecretKeySpec(
                            secretKey.getBytes(StandardCharsets.UTF_8),
                            "AES"
                    );

            Cipher cipher = Cipher.getInstance("AES");

            cipher.init(Cipher.DECRYPT_MODE, key);

            byte[] decodedData =
                    Base64.getDecoder().decode(encryptedData);

            return new String(
                    cipher.doFinal(decodedData),
                    StandardCharsets.UTF_8
            );

        } catch (Exception e) {
            logger.error("AES decryption failed", e);
            throw new RuntimeException("Decryption failed");
        }
    }
}