package com.example.step_project_beck_spring.controller;

import com.example.step_project_beck_spring.dto.chat.ChatMessageRequest;
import com.example.step_project_beck_spring.dto.chat.ChatMessageResponse;
import com.example.step_project_beck_spring.dto.chat.ChatThreadResponse;
import com.example.step_project_beck_spring.entities.User;
import com.example.step_project_beck_spring.repository.UserRepository;
import com.example.step_project_beck_spring.service.CurrentUserService;
import com.example.step_project_beck_spring.service.chat.ChatService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;

import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/chat")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
@Tag(name = "Chat", description = "API для роботи з чатом та повідомленнями")
public class ChatController {

    private final ChatService chatService;
    private final CurrentUserService currentUserService;
    private final UserRepository userRepository;

    @Operation(summary = "Отримати або створити тред з користувачем", description = "Створює новий тред або повертає існуючий тред між поточним користувачем та іншим користувачем")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Тред успішно отримано або створено"),
            @ApiResponse(responseCode = "404", description = "Користувач не знайдено")
    })
    @GetMapping("/thread/{otherUserId}")
    public ResponseEntity<?> getOrCreateThread(@PathVariable UUID otherUserId) {
        try {
            User currentUser = currentUserService.getCurrentUser();
            User otherUser = userRepository.findById(otherUserId)
                    .orElseThrow(() -> new IllegalArgumentException("User not found: " + otherUserId));
            ChatThreadResponse thread = chatService.getOrCreateThread(currentUser, otherUser);
            return ResponseEntity.ok(thread);
        } catch (AccessDeniedException e) {
            throw e;
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(Map.of("error", "Chat is temporarily unavailable. Please try again later."));
        }
    }

    @Operation(summary = "Отримати всі треди користувача", description = "Повертає список всіх чат-тредів поточного користувача, відсортованих за часом оновлення")
    @ApiResponse(responseCode = "200", description = "Список тредів успішно отримано")
    @GetMapping("/threads")
    public ResponseEntity<List<ChatThreadResponse>> getThreads() {
        try {
            User currentUser = currentUserService.getCurrentUser();
            List<ChatThreadResponse> threads = chatService.getThreadsForUser(currentUser);
            return ResponseEntity.ok(threads);
        } catch (AccessDeniedException e) {
            throw e;
        } catch (Exception e) {
            return ResponseEntity.ok(Collections.emptyList());
        }
    }

    @Operation(summary = "Отримати повідомлення треду", description = "Повертає останні 20 повідомлень з треду та відмічає їх як прочитані")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Повідомлення успішно отримано"),
            @ApiResponse(responseCode = "404", description = "Тред не знайдено")
    })
    @GetMapping("/thread/{threadId}/messages")
    public ResponseEntity<List<ChatMessageResponse>> getMessages(@PathVariable UUID threadId) {
        User currentUser = currentUserService.getCurrentUser();
        List<ChatMessageResponse> messages = chatService.getMessagesForThread(threadId, currentUser);
        return ResponseEntity.ok(messages);
    }

    @Operation(summary = "Надіслати повідомлення в тред", description = "Додає нове повідомлення в чат-тред (REST, без WebSocket)")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Повідомлення надіслано"),
            @ApiResponse(responseCode = "400", description = "Порожній контент"),
            @ApiResponse(responseCode = "404", description = "Тред не знайдено")
    })
    @PostMapping("/thread/{threadId}/messages")
    public ResponseEntity<ChatMessageResponse> sendMessage(
            @PathVariable UUID threadId,
            @RequestBody java.util.Map<String, String> body) {
        String content = body != null ? body.get("content") : null;
        if (content == null || content.isBlank()) {
            return ResponseEntity.badRequest().build();
        }
        User currentUser = currentUserService.getCurrentUser();
        ChatMessageRequest request = new ChatMessageRequest();
        request.setThreadId(threadId);
        request.setContent(content.trim());
        request.setSenderUserId(currentUser.getId());
        ChatMessageResponse response = chatService.sendMessage(request);
        return ResponseEntity.ok(response);
    }


    @Operation(summary = "Відмітити тред як прочитаний", description = "Оновлює статус прочитання повідомлень у треді для поточного користувача")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Тред успішно відмічено як прочитаний"),
            @ApiResponse(responseCode = "404", description = "Тред не знайдено")
    })
    @PostMapping("/thread/{threadId}/read")
    public ResponseEntity<Void> markAsRead(@PathVariable UUID threadId) {
        User currentUser = currentUserService.getCurrentUser();
        chatService.markThreadAsRead(threadId, currentUser);
        return ResponseEntity.ok().build();
    }

    @Operation(summary = "Видалити тред", description = "Видаляє весь чат-тред з усіма повідомленнями. Доступно тільки для учасників треду")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Тред успішно видалено"),
            @ApiResponse(responseCode = "404", description = "Тред не знайдено"),
            @ApiResponse(responseCode = "403", description = "Користувач не є учасником треду")
    })
    @DeleteMapping("/thread/{threadId}")
    public ResponseEntity<Void> deleteThread(@PathVariable UUID threadId) {
        User currentUser = currentUserService.getCurrentUser();
        chatService.deleteThread(threadId, currentUser);
        return ResponseEntity.ok().build();
    }

    @Operation(summary = "Видалити повідомлення", description = "Видаляє окреме повідомлення з чату. Доступно тільки для автора повідомлення")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Повідомлення успішно видалено"),
            @ApiResponse(responseCode = "404", description = "Повідомлення не знайдено"),
            @ApiResponse(responseCode = "403", description = "Користувач не є автором повідомлення")
    })
    @DeleteMapping("/message/{messageId}")
    public ResponseEntity<Void> deleteMessage(@PathVariable UUID messageId) {
        User currentUser = currentUserService.getCurrentUser();
        chatService.deleteMessage(messageId, currentUser);
        return ResponseEntity.ok().build();
    }
}

