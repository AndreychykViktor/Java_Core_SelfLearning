package com.example.step_project_beck_spring.dto.chat;


import com.example.step_project_beck_spring.entities.ChatMessage;

import java.time.LocalDateTime;
import java.util.UUID;

public class ChatMessageResponse {

    private UUID id;
    private UUID threadId;
    private UUID senderId;
    private String senderUsername;
    private String senderDisplayName;
    private String senderAvatarUrl;
    private String content;
    private LocalDateTime createdAt;
    private String messageType;

    public ChatMessageResponse() {
    }

    public ChatMessageResponse(UUID id, UUID threadId, UUID senderId, String senderUsername,
                              String senderDisplayName, String senderAvatarUrl,
                              String content, LocalDateTime createdAt, String messageType) {
        this.id = id;
        this.threadId = threadId;
        this.senderId = senderId;
        this.senderUsername = senderUsername;
        this.senderDisplayName = senderDisplayName;
        this.senderAvatarUrl = senderAvatarUrl;
        this.content = content;
        this.createdAt = createdAt;
        this.messageType = messageType;
    }

    /** Ім'я/нік відправника: "Ім'я Прізвище" або email, ніколи не null. */
    private static String displayNameFor(com.example.step_project_beck_spring.entities.User user) {
        if (user == null) return "User";
        String first = user.getFirstName() != null ? user.getFirstName() : "";
        String last = user.getLastName() != null ? user.getLastName() : "";
        String name = (first + " " + last).trim();
        if (!name.isEmpty()) return name;
        String email = user.getEmail();
        return (email != null && !email.isBlank()) ? email : "User";
    }

    public static ChatMessageResponse from(ChatMessage message) {
        var sender = message.getSender();
        return new ChatMessageResponse(
                message.getId(),
                message.getThread().getId(),
                sender.getId(),
                sender.getUsername(),
                displayNameFor(sender),
                sender.getAvatarUrl(),
                message.getContent(),
                message.getCreatedAt(),
                message.getMessageType() != null ? message.getMessageType().name() : "TEXT"
        );
    }


    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public UUID getThreadId() {
        return threadId;
    }

    public void setThreadId(UUID threadId) {
        this.threadId = threadId;
    }

    public UUID getSenderId() {
        return senderId;
    }

    public void setSenderId(UUID senderId) {
        this.senderId = senderId;
    }

    public String getSenderUsername() {
        return senderUsername;
    }

    public void setSenderUsername(String senderUsername) {
        this.senderUsername = senderUsername;
    }

    public String getSenderDisplayName() {
        return senderDisplayName;
    }

    public void setSenderDisplayName(String senderDisplayName) {
        this.senderDisplayName = senderDisplayName;
    }

    public String getSenderAvatarUrl() {
        return senderAvatarUrl;
    }

    public void setSenderAvatarUrl(String senderAvatarUrl) {
        this.senderAvatarUrl = senderAvatarUrl;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public String getMessageType() {
        return messageType;
    }

    public void setMessageType(String messageType) {
        this.messageType = messageType;
    }

}

