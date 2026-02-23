package com.example.step_project_beck_spring.config;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import org.springframework.boot.autoconfigure.condition.ConditionalOnExpression;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestTemplate;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;

@Configuration
public class FirebaseConfig {

    /** Created only when FIREBASE_SERVICE_ACCOUNT_JSON is set (e.g. in Heroku Config Vars). */
    @Bean
    @ConditionalOnExpression("T(org.springframework.util.StringUtils).hasText('${FIREBASE_SERVICE_ACCOUNT_JSON:}')")
    public FirebaseApp firebaseApp() throws IOException {
        String jsonCredentials = System.getenv("FIREBASE_SERVICE_ACCOUNT_JSON");
        ByteArrayInputStream serviceAccountStream = new ByteArrayInputStream(
                jsonCredentials.getBytes(StandardCharsets.UTF_8)
        );
        FirebaseOptions options = FirebaseOptions.builder()
                .setCredentials(GoogleCredentials.fromStream(serviceAccountStream))
                .build();
        return FirebaseApp.initializeApp(options);
    }

    @Bean
    public RestTemplate restTemplate() {
        return new RestTemplate();
    }
}