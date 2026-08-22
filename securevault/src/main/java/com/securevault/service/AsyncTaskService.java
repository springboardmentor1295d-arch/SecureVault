package com.securevault.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class AsyncTaskService {

    private static final Logger logger =
            LoggerFactory.getLogger(AsyncTaskService.class);

    @Async("customTaskExecutor")
    public void sendEmailNotification(String email) {

        logger.info(
                "Email Notification Thread: {}",
                Thread.currentThread().getName()
        );

        try {
            Thread.sleep(3000);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();

            logger.warn(
                    "Email notification interrupted for user"
            );
        }

        logger.info("Email notification completed");
    }

    @Async("customTaskExecutor")
    public void logActivity(String activity) {

        logger.info(
                "Activity Logging Thread: {}",
                Thread.currentThread().getName()
        );

        logger.info("Activity: {}", activity);
    }
}