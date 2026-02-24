package com.example.step_project_beck_spring.controller;

import com.example.step_project_beck_spring.service.CurrentUserService;
import com.example.step_project_beck_spring.service.PostService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Стрічка (feed) у форматі, очікуваному фронтом: cursor-пагінація, список ID постів.
 * GET /api/feed/get-feed-page?type=For+You&cursor=0&limit=10
 */
@RestController
@RequestMapping("/api/feed")
@RequiredArgsConstructor
public class FeedController {

    private final PostService postService;
    private final CurrentUserService currentUserService;

    @GetMapping("/get-feed-page")
    public ResponseEntity<Map<String, Object>> getFeedPage(
            @RequestParam(defaultValue = "For You") String type,
            @RequestParam(defaultValue = "0") long cursor,
            @RequestParam(defaultValue = "10") int limit,
            @RequestParam(required = false) String userId) {
        if (limit <= 0 || limit > 100) limit = 10;

        boolean authenticated = SecurityContextHolder.getContext().getAuthentication() != null
                && SecurityContextHolder.getContext().getAuthentication().isAuthenticated()
                && !"anonymousUser".equals(SecurityContextHolder.getContext().getAuthentication().getPrincipal());

        if (!authenticated) {
            Map<String, Object> empty = new HashMap<>();
            empty.put("posts", List.<String>of());
            empty.put("nextCursor", null);
            return ResponseEntity.ok(empty);
        }

        int page = cursor < 0 ? 0 : (int) (cursor / limit);
        Pageable pageable = PageRequest.of(page, limit);
        var feedPage = (userId != null && !userId.isBlank())
                ? parseUserIdAndGetUserPosts(userId, pageable)
                : "For You".equalsIgnoreCase(type)
                ? postService.getGlobalFeed(pageable)
                : "Following".equalsIgnoreCase(type)
                ? postService.getFeed(pageable)
                : postService.getRecommended(pageable);

        List<String> postIds = feedPage.getContent().stream()
                .map(p -> p.getId() != null ? p.getId().toString() : null)
                .filter(id -> id != null)
                .collect(Collectors.toList());

        boolean hasNext = feedPage.hasNext();
        Long nextCursor = hasNext ? (long) (page + 1) * limit : null;

        Map<String, Object> body = new HashMap<>();
        body.put("posts", postIds);
        body.put("nextCursor", nextCursor);
        return ResponseEntity.ok(body);
    }

    private Page<com.example.step_project_beck_spring.dto.PostDto> parseUserIdAndGetUserPosts(String userId, Pageable pageable) {
        try {
            return postService.getUserPosts(UUID.fromString(userId.trim()), pageable);
        } catch (IllegalArgumentException e) {
            return new PageImpl<>(List.of(), pageable, 0);
        }
    }
}
