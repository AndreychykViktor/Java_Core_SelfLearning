// src/main/java/com/example/step_project_beck_spring/service/AuthenticationService.java
package com.example.step_project_beck_spring.service;

import com.example.step_project_beck_spring.request.AuthResponse;
import com.example.step_project_beck_spring.request.LoginRequest;
import com.example.step_project_beck_spring.request.RegisterRequest;
import com.example.step_project_beck_spring.entities.User;
import com.example.step_project_beck_spring.repository.UserRepository;
import com.google.firebase.FirebaseApp;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseAuthException;
import com.google.firebase.auth.UserRecord;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthenticationService {

    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final RestTemplate restTemplate;
    private final Optional<FirebaseApp> firebaseApp;

    @Value("${firebase.web-api-key}")
    private String firebaseWebApiKey;

    /** РЕЄСТРАЦІЯ */
    public AuthResponse register(RegisterRequest request) {
        if (firebaseApp.isEmpty()) {
            throw new IllegalStateException(
                    "Registration is disabled: FIREBASE_SERVICE_ACCOUNT_JSON is not set. Add it in Heroku Config Vars to enable email/password sign-up."
            );
        }
        if (userRepository.findByEmail(request.email()).isPresent()) {
            throw new RuntimeException("Email already taken / Цей email вже зайнятий");
        }

        UserRecord.CreateRequest createRequest = new UserRecord.CreateRequest()
                .setEmail(request.email())
                .setPassword(request.password())
                .setDisplayName(request.firstName() + " " + request.lastName())
                .setEmailVerified(true); // Без перевірки email

        UserRecord firebaseUser;
        try {
            firebaseUser = FirebaseAuth.getInstance().createUser(createRequest);
        } catch (FirebaseAuthException e) {
            throw new RuntimeException("Failed to create user in Firebase: " + e.getMessage());
        }

        User user = User.builder()
                .firstName(request.firstName())
                .lastName(request.lastName())
                .email(request.email())
                .birthDate(request.birthDate())
                .firebaseUid(firebaseUser.getUid())
                .build();

        userRepository.save(user);

        String token = jwtService.generateToken(user, false);
        return new AuthResponse(token);
    }

    /** ЛОГІН */
    public AuthResponse login(LoginRequest request) {
        // Використовуємо REST API для signInWithPassword
        String url = "https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=" + firebaseWebApiKey;

        Map<String, Object> body = new HashMap<>();
        body.put("email", request.getEmail());
        body.put("password", request.getPassword());
        body.put("returnSecureToken", true);

        @SuppressWarnings("unchecked")
        Map<String, Object> response = restTemplate.postForObject(url, body, Map.class);

        if (response == null || response.containsKey("error")) {
            throw new RuntimeException("Invalid email or password / Невірний email або пароль");
        }

        String uid = (String) response.get("localId");

        User user = userRepository.findByFirebaseUid(uid)
                .orElseThrow(() -> new RuntimeException("User not found"));

        String token = jwtService.generateToken(user, request.isRememberMe());
        return new AuthResponse(token);
    }

    private static final String GOOGLE_USERINFO_URL = "https://www.googleapis.com/oauth2/v3/userinfo";

    /** Google OAuth: перевірка access token та видача JWT (для фронту з useGoogleLogin) */
    public AuthResponse googleLogin(String accessToken) {
        if (accessToken == null || accessToken.isBlank()) {
            throw new RuntimeException("Google token is missing");
        }
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(accessToken);
        Map<?, ?> response;
        try {
            response = restTemplate.exchange(
                    GOOGLE_USERINFO_URL,
                    HttpMethod.GET,
                    new HttpEntity<>(headers),
                    Map.class
            ).getBody();
        } catch (Exception e) {
            log.warn("Google userinfo failed: {}", e.getMessage());
            throw new RuntimeException("Invalid Google token or token expired");
        }
        if (response == null) {
            throw new RuntimeException("No user info from Google");
        }
        String googleId = (String) response.get("sub");
        String email = (String) response.get("email");
        String firstName = (String) response.get("given_name");
        String lastName = (String) response.get("family_name");
        String picture = (String) response.get("picture");
        if (email == null || email.isBlank()) {
            throw new RuntimeException("Google did not provide email");
        }
        User user = userRepository.findByGoogleId(googleId)
                .orElseGet(() -> userRepository.findByEmail(email)
                        .map(existing -> {
                            existing.setGoogleId(googleId);
                            if (picture != null) existing.setAvatarUrl(picture);
                            return userRepository.save(existing);
                        })
                        .orElseGet(() -> {
                            User newUser = User.builder()
                                    .googleId(googleId)
                                    .email(email)
                                    .firstName(firstName != null && !firstName.isBlank() ? firstName : "Google")
                                    .lastName(lastName != null && !lastName.isBlank() ? lastName : "User")
                                    .avatarUrl(picture)
                                    .createdAt(LocalDateTime.now())
                                    .build();
                            return userRepository.save(newUser);
                        }));
        String token = jwtService.generateToken(user, true);
        return new AuthResponse(token);
    }
}