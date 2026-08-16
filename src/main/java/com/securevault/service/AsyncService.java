package com.securevault.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class AsyncService {

    @Async("vaultTaskExecutor")
    public void sendEmail(String email) {

        log.info("Email task started on thread : {}",
                Thread.currentThread().getName());

        try {
            Thread.sleep(3000);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }

        log.info("Email sent to {}", email);
        log.info("Email Thread : {}",
                Thread.currentThread().getName());
    }

    @Async("vaultTaskExecutor")
    public void logActivity(String action) {

        log.info("Activity log thread : {}",
                Thread.currentThread().getName());

        try {
            Thread.sleep(1000);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }

        log.info("Activity Logged : {}", action);

        log.info("Activity Thread : {}",
                Thread.currentThread().getName());
    }

    @Async("vaultTaskExecutor")
    public void recalculatePasswordStrength(Long credentialId) {

        log.info("Password strength thread : {}",
                Thread.currentThread().getName());

        try {
            Thread.sleep(2000);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }

        log.info("Password strength recalculated for {}",
                credentialId);

        log.info("Password Strength Thread : {}",
                Thread.currentThread().getName());
    }

}