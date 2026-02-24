package com.example.step_project_beck_spring.controller;

import com.example.step_project_beck_spring.dto.UserPublicDTO;
import com.example.step_project_beck_spring.entities.User;
import com.example.step_project_beck_spring.repository.UserRepository;
import com.example.step_project_beck_spring.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Публічні ендпоінти для списків користувачів (шлях /api/users — множина).
 * GET /api/users/get-top-five — топ-5 користувачів для сайдбару (ID у вигляді рядків UUID).
 * POST /api/users/get-users — батч по ID (body: ["uuid1", "uuid2", ...]).
 */
@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UsersController {

    private final UserRepository userRepository;
    private final UserService userService;

    @GetMapping("/get-top-five")
    public ResponseEntity<List<String>> getTopFive() {
        List<String> ids = userRepository.findAll(PageRequest.of(0, 5))
                .stream()
                .map(u -> u.getId().toString())
                .collect(Collectors.toList());
        return ResponseEntity.ok(ids);
    }

    /** Пагінований список ID користувачів для Explore (discover). */
    @GetMapping("/get-discover")
    public ResponseEntity<Map<String, Object>> getDiscover(
            @RequestParam(defaultValue = "0") int cursor,
            @RequestParam(defaultValue = "20") int limit) {
        if (limit <= 0 || limit > 100) limit = 20;
        int page = Math.max(0, cursor);
        var slice = userRepository.findAll(PageRequest.of(page, limit));
        List<String> userIds = slice.getContent().stream()
                .map(u -> u.getId().toString())
                .collect(Collectors.toList());
        boolean hasNext = slice.hasNext();
        Map<String, Object> body = new HashMap<>();
        body.put("users", userIds);
        body.put("nextCursor", hasNext ? page + 1 : null);
        return ResponseEntity.ok(body);
    }

    /**
     * Батч отримання користувачів. idStr може бути UUID або email (для профілю за посиланням).
     */
    @PostMapping("/get-users")
    public ResponseEntity<List<UserPublicDTO>> getUsersByIds(@RequestBody List<String> ids) {
        if (ids == null || ids.isEmpty()) {
            return ResponseEntity.ok(List.of());
        }
        List<UserPublicDTO> list = ids.stream()
                .map(idStr -> {
                    if (idStr == null || idStr.isBlank()) return null;
                    try {
                        return userRepository.findByIdWithCollections(UUID.fromString(idStr.trim())).orElse(null);
                    } catch (Exception e) {
                        return userRepository.findByEmail(idStr.trim()).map(u ->
                                userRepository.findByIdWithCollections(u.getId()).orElse(u)).orElse(null);
                    }
                })
                .filter(u -> u != null)
                .map(this::mapToPublicDto)
                .collect(Collectors.toList());
        return ResponseEntity.ok(list);
    }

    private UserPublicDTO mapToPublicDto(User user) {
        UserPublicDTO dto = new UserPublicDTO();
        dto.setId(user.getId());
        dto.setFirstName(user.getFirstName());
        dto.setLastName(user.getLastName());
        dto.setEmail(user.getEmail());
        dto.setAvatarUrl(user.getAvatarUrl());
        dto.setBackgroundImg(user.getBackgroundImgUrl());
        dto.setFollowersCount(user.getFollowers() != null ? user.getFollowers().size() : 0);
        dto.setFollowingCount(user.getFollowing() != null ? user.getFollowing().size() : 0);
        dto.setPostsCount(user.getPosts() != null ? user.getPosts().size() : 0);
        dto.setFollowing(userService.isFollowing(user));
        return dto;
    }
}
