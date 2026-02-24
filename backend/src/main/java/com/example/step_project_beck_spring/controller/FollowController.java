package com.example.step_project_beck_spring.controller;

import com.example.step_project_beck_spring.dto.UserSummaryDto;
import com.example.step_project_beck_spring.service.CurrentUserService;
import com.example.step_project_beck_spring.service.FollowService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/follow")
@RequiredArgsConstructor
public class FollowController {
    private final FollowService followService;
    private final CurrentUserService currentUserService;

    @PostMapping("/{targetUserId}")
    public ResponseEntity<Void> follow(@PathVariable UUID targetUserId) {
        followService.follow(currentUserService.getCurrentUserId(), targetUserId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{targetUserId}")
    public ResponseEntity<Void> unfollow(@PathVariable UUID targetUserId) {
        followService.unfollow(currentUserService.getCurrentUserId(), targetUserId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/status/{targetUserId}")
    public ResponseEntity<Boolean> isFollowing(@PathVariable UUID targetUserId) {
        boolean following = followService.isFollowing(currentUserService.getCurrentUserId(), targetUserId);
        return ResponseEntity.ok(following);
    }

    @GetMapping("/me/following")
    public ResponseEntity<List<UserSummaryDto>> getMyFollowing() {
        List<UserSummaryDto> result = followService.getFollowing(currentUserService.getCurrentUserId());
        return ResponseEntity.ok(result);
    }

    @GetMapping("/me/followers")
    public ResponseEntity<List<UserSummaryDto>> getMyFollowers() {
        List<UserSummaryDto> result = followService.getFollowers(currentUserService.getCurrentUserId());
        return ResponseEntity.ok(result);
    }

    //Список користувачів, на яких підписаний userId (профіль іншого користувача).
    @GetMapping("/{userId}/following")
    public ResponseEntity<List<UserSummaryDto>> getUserFollowing(@PathVariable UUID userId) {
        List<UserSummaryDto> result = followService.getFollowing(userId);
        return ResponseEntity.ok(result);
    }

    //Список користувачів, які підписані на userId (профіль іншого користувача).
    @GetMapping("/{userId}/followers")
    public ResponseEntity<List<UserSummaryDto>> getUserFollowers(@PathVariable UUID userId) {
        List<UserSummaryDto> result = followService.getFollowers(userId);
        return ResponseEntity.ok(result);
    }

    //Кількість фоловерів користувача.
     //Можна використовувати для відображення на сторінці профілю.
    @GetMapping("/{userId}/followers/count")
    public ResponseEntity<Long> getFollowersCount(@PathVariable UUID userId) {
        long count = followService.countFollowers(userId);
        return ResponseEntity.ok(count);
    }

    //Кількість фолловінгів користувача.
    @GetMapping("/{userId}/following/count")
    public ResponseEntity<Long> getFollowingCount(@PathVariable UUID userId) {
        long count = followService.countFollowing(userId);
        return ResponseEntity.ok(count);
    }
}


