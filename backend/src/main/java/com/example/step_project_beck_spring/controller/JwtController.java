// src/main/java/com/example/step_project_beck_spring/controller/JwtController.java
package com.example.step_project_beck_spring.controller;

import com.example.step_project_beck_spring.dto.UpdateUserRequest;
import com.example.step_project_beck_spring.dto.UserPublicDTO;
import com.example.step_project_beck_spring.request.AuthResponse;
import com.example.step_project_beck_spring.request.LoginRequest;
import com.example.step_project_beck_spring.request.RegisterRequest;
import com.example.step_project_beck_spring.service.AuthenticationService;
import com.example.step_project_beck_spring.service.CurrentUserService;
import com.example.step_project_beck_spring.service.UploadService;
import com.example.step_project_beck_spring.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

import java.util.Collections;
import java.time.Duration;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "API для автентифікації та реєстрації користувачів")
public class JwtController {

    private final AuthenticationService authenticationService;
    private final UserService userService;
    private final UploadService uploadService;
    private final CurrentUserService currentUserService;

    private static final int SHORT_EXPIRATION_SECONDS = 6 * 3600;   // 6 годин
    private static final int LONG_EXPIRATION_SECONDS = 7 * 24 * 3600; // 7 днів

    @Operation(summary = "Реєстрація нового користувача", description = "Створює нового користувача та повертає JWT токен")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Користувач успішно зареєстрований"),
            @ApiResponse(responseCode = "409", description = "Користувач з таким email вже існує"),
            @ApiResponse(responseCode = "400", description = "Невірні дані реєстрації")
    })
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody @Valid RegisterRequest request) {
        try {
            AuthResponse authResponse = authenticationService.register(request);

            // Для register — короткий термін (6 годин)
            ResponseCookie jwtCookie = createJwtCookie(authResponse.token(), false);

            return ResponseEntity.ok()
                    .header(HttpHeaders.SET_COOKIE, jwtCookie.toString())
                    .body(authResponse);

        } catch (RuntimeException e) {
            String msg = e.getMessage().toLowerCase();
            if (msg.contains("taken") || msg.contains("exists")) {
                return ResponseEntity.status(409).body(Map.of("error", e.getMessage()));
            }
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @Operation(summary = "Автентифікація користувача", description = "Перевіряє email та пароль, повертає JWT токен")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Успішна автентифікація, повертається JWT токен"),
            @ApiResponse(responseCode = "401", description = "Невірний email або пароль")
    })
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody @Valid LoginRequest request) {
        try {
            AuthResponse authResponse = authenticationService.login(request);

            ResponseCookie jwtCookie = createJwtCookie(authResponse.token(), request.isRememberMe());

            return ResponseEntity.ok()
                    .header(HttpHeaders.SET_COOKIE, jwtCookie.toString())
                    .body(authResponse);

        } catch (RuntimeException e) {
            return ResponseEntity.status(401).body(Map.of("error", e.getMessage()));
        }
    }

    @Operation(summary = "Увійти через Google", description = "Приймає Google access token (від useGoogleLogin на фронті), повертає JWT")
    @PostMapping("/google-login")
    public ResponseEntity<?> googleLogin(@RequestBody Map<String, String> body) {
        String token = body != null ? body.get("token") : null;
        if (token == null || token.isBlank()) {
            return ResponseEntity.badRequest().body(Collections.singletonMap("error", "Missing token"));
        }
        try {
            AuthResponse authResponse = authenticationService.googleLogin(token);
            return ResponseEntity.ok(authResponse);
        } catch (RuntimeException e) {
            return ResponseEntity.status(401).body(Collections.singletonMap("error", e.getMessage()));
        }
    }

    @Operation(summary = "Поточний користувач", description = "Повертає профіль авторизованого користувача (JWT обов'язчний)")
    @GetMapping("/me")
    public ResponseEntity<UserPublicDTO> getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        UserPublicDTO user = userService.getUserByEmail(email);
        return ResponseEntity.ok(user);
    }

    @Operation(summary = "Оновити профіль (multipart)", description = "Оновлює профіль з опціональними аватаром та банером")
    @PostMapping("/update-profile")
    public ResponseEntity<UserPublicDTO> updateProfile(
            @RequestParam(value = "displayName", required = false) String displayName,
            @RequestParam(value = "username", required = false) String username,
            @RequestParam(value = "bio", required = false) String bio,
            @RequestParam(value = "profilePicture", required = false) MultipartFile profilePicture,
            @RequestParam(value = "bannerImage", required = false) MultipartFile bannerImage) {
        UUID userId = currentUserService.getCurrentUserId();
        String avatarUrl = null;
        String backgroundImgUrl = null;
        if (profilePicture != null && !profilePicture.isEmpty()) {
            avatarUrl = uploadService.uploadImage(profilePicture, "users/avatars/" + userId);
        }
        if (bannerImage != null && !bannerImage.isEmpty()) {
            backgroundImgUrl = uploadService.uploadImage(bannerImage, "users/backgrounds/" + userId);
        }
        UpdateUserRequest request = new UpdateUserRequest(
                displayName != null && !displayName.isBlank() ? displayName : null,
                username != null && !username.isBlank() ? username : null,
                avatarUrl,
                backgroundImgUrl,
                null
        );
        userService.updateProfile(request);
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(userService.getUserByEmail(email));
    }

    private ResponseCookie createJwtCookie(String token, boolean rememberMe) {
        int maxAge = rememberMe ? LONG_EXPIRATION_SECONDS : SHORT_EXPIRATION_SECONDS;

        return ResponseCookie.from("jwt", token)
                .httpOnly(true)
                .secure(true)                    // HTTPS на Render
                .sameSite("None")
                .path("/")
                .maxAge(Duration.ofSeconds(maxAge))
                .build();
    }

    // Валідація
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleValidationExceptions(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getFieldErrors().forEach(error ->
                errors.put(error.getField(), error.getDefaultMessage())
        );
        return ResponseEntity.badRequest().body(errors);
    }
}