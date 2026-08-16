package com.securevault.service;

import com.securevault.entity.Credential;
import com.securevault.entity.User;
import com.securevault.dto.PasswordHealthReport;
import com.securevault.dto.PasswordStrengthResponse;
import com.securevault.repository.CredentialRepository;
import com.securevault.repository.UserRepository;
import com.securevault.util.AESUtil;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PasswordHealthService {

    private final CredentialRepository credentialRepository;
    private final UserRepository userRepository;
    private final PasswordStrengthService passwordStrengthService;

    public PasswordHealthService(
            CredentialRepository credentialRepository,
            UserRepository userRepository,
            PasswordStrengthService passwordStrengthService) {

        this.credentialRepository = credentialRepository;
        this.userRepository = userRepository;
        this.passwordStrengthService = passwordStrengthService;
    }

    public PasswordHealthReport generateReport(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        List<Credential> credentials =
                credentialRepository.findByUserIdAndDeletedFalse(
                        user.getId()
                );

        long totalCredentials = credentials.size();

        long weakPasswordCount = 0;
        long mediumPasswordCount = 0;
        long strongPasswordCount = 0;

        for (Credential credential : credentials) {

            String decryptedPassword =
                    AESUtil.decrypt(credential.getPassword());

            PasswordStrengthResponse result =
                    passwordStrengthService.analyze(
                            decryptedPassword
                    );

            String strength = result.getStrength();

            if ("Weak".equalsIgnoreCase(strength)) {

                weakPasswordCount++;

            } else if ("Medium".equalsIgnoreCase(strength)) {

                mediumPasswordCount++;

            } else {

                // Strong + Very Strong
                strongPasswordCount++;
            }
        }

        return new PasswordHealthReport(
                totalCredentials,
                strongPasswordCount,
                mediumPasswordCount,
                weakPasswordCount
        );
    }
}