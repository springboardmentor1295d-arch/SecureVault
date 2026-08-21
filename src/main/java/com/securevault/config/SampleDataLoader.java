package com.securevault.config;

import com.securevault.entity.Category;
import com.securevault.entity.Credential;
import com.securevault.entity.User;
import com.securevault.repository.CredentialRepository;
import com.securevault.repository.UserRepository;
import com.securevault.util.AESUtil;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SampleDataLoader {

    @Bean
    CommandLineRunner loadSampleData(
            UserRepository userRepository,
            CredentialRepository credentialRepository) {

        return args -> {

            User user = userRepository
                    .findByEmail("anupam123@gmail.com")
                    .orElse(null);

            if (user == null) {
                return;
            }

            if (credentialRepository.countByUserId(user.getId()) >= 50) {
                return;
            }

            Category[] categories = Category.values();

            for (int i = 1; i <= 50; i++) {

                Credential credential = new Credential();

                credential.setTitle("Sample " + i);
                credential.setUsername("user" + i);
                credential.setPassword(AESUtil.encrypt("Pass@" + i));
                credential.setWebsite("https://site" + i + ".com");
                credential.setNotes("Generated sample credential");
                credential.setCategory(categories[i % categories.length]);
                credential.setUser(user);

                credentialRepository.save(credential);
            }

            System.out.println("50 Sample Credentials Created");
        };
    }
}