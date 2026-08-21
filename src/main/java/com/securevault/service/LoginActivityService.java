package com.securevault.service;

import com.securevault.dto.LoginActivityReport;
import com.securevault.repository.LoginAttemptRepository;
import org.springframework.stereotype.Service;

@Service
public class LoginActivityService {

    private final LoginAttemptRepository loginAttemptRepository;

    public LoginActivityService(
            LoginAttemptRepository loginAttemptRepository) {

        this.loginAttemptRepository = loginAttemptRepository;
    }

    public LoginActivityReport generateReport(String email) {

        long totalAttempts =
                loginAttemptRepository.countByEmail(email);

        long successfulLogins =
                loginAttemptRepository
                        .countByEmailAndSuccessTrue(email);

        long failedLogins =
                loginAttemptRepository
                        .countByEmailAndSuccessFalse(email);

        double failedLoginRate = 0.0;

        if (totalAttempts > 0) {
            failedLoginRate =
                    (failedLogins * 100.0) / totalAttempts;
        }

        return new LoginActivityReport(
                totalAttempts,
                successfulLogins,
                failedLogins,
                Math.round(failedLoginRate * 100.0) / 100.0
        );
    }
}