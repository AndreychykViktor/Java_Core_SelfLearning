// src/main/java/com/example/step_project_beck_spring/filter/JwtAuthenticationFilter.java
package com.example.step_project_beck_spring.filter;

import com.example.step_project_beck_spring.entities.User;
import com.example.step_project_beck_spring.repository.UserRepository;
import com.example.step_project_beck_spring.service.JwtService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * Головний JWT-фільтр.
 * Виконується при кожному запиті (один раз — тому extends OncePerRequestFilter).
 * Підтримує тільки HttpOnly-куку з назвою "jwt" (перевірка only cookie).
 *
 * Якщо токен валідний — автоматично "логінить" користувача в SecurityContext.
 */
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;         // для розбору та валідації JWT
    private final UserRepository userRepository; // щоб знайти користувача за email з токена

    // Spring сам інжектить залежності через конструктор
    public JwtAuthenticationFilter(JwtService jwtService, UserRepository userRepository) {
        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    /**
     * Визначає, чи потрібно застосовувати фільтр для цього запиту.
     * Вимикаємо фільтр для публічних auth-ендпоінтів (login, register, …) та /ws/**.
     * Для /api/auth/me та /api/auth/update-profile фільтр працює (потрібен JWT).
     */
    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getRequestURI();
        if (path == null) return false;
        if (path.startsWith("/ws/")) return true;
        if (!path.startsWith("/api/auth/")) return false;
        return !path.startsWith("/api/auth/me") && !path.startsWith("/api/auth/update-profile");
    }

    /**
     * Основна логіка фільтра.
     */
    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {

        String jwt = null;

        // Спочатку перевіряємо заголовок Authorization: Bearer <token> (для SPA)
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            jwt = authHeader.substring(7);
        }
        // Інакше — кука "jwt"
        if (jwt == null && request.getCookies() != null) {
            for (Cookie cookie : request.getCookies()) {
                if ("jwt".equals(cookie.getName())) {
                    jwt = cookie.getValue();
                    break;
                }
            }
        }

        // Якщо токена взагалі немає — просто продовжуємо ланцюжок (запит піде як анонімний)
        if (jwt == null) {
            filterChain.doFilter(request, response);
            return;
        }

        // Витягуємо email (або інший username) з JWT
        String userEmail = jwtService.extractUsername(jwt);

        // Перевіряємо, чи є email і чи користувач ще не автентифікований у цьому запиті
        if (userEmail != null && SecurityContextHolder.getContext().getAuthentication() == null) {

            // Шукаємо користувача в базі за email з токена
            User user = userRepository.findByEmail(userEmail).orElse(null);

            // Якщо користувач існує і токен валідний (не прострочений, підпис правильний тощо)
            if (user != null && jwtService.validateToken(jwt, user)) {

                // Створюємо об’єкт автентифікації для Spring Security
                UsernamePasswordAuthenticationToken authToken =
                        new UsernamePasswordAuthenticationToken(
                                user,                    // principal — сам об’єкт User
                                null,                    // credentials — не потрібні, бо вже є JWT
                                user.getAuthorities()    // ролі/права користувача
                        );

                // Додаємо деталі запиту (IP, sessionId тощо) — корисно для логування/аудиту
                authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

                // Зберігаємо автентифікацію в SecurityContext — тепер @AuthenticationPrincipal працює!
                SecurityContextHolder.getContext().setAuthentication(authToken);
            }
        }

        // У будь-якому випадку продовжуємо ланцюжок фільтрів
        filterChain.doFilter(request, response);
    }
}