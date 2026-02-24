package com.example.step_project_beck_spring.dto.chat;

import java.util.UUID;

public class ChatContactResponse {

    private UUID id;
    private String username;
    private String email;
    private String displayName;
    private String avatarUrl;

    public ChatContactResponse() {
    }

    public ChatContactResponse(UUID id, String username) {
        this.id = id;
        this.username = username;
        this.email = null;
        this.displayName = null;
        this.avatarUrl = null;
    }

    public ChatContactResponse(UUID id, String username, String email) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.displayName = null;
        this.avatarUrl = null;
    }

    public ChatContactResponse(UUID id, String username, String email, String displayName, String avatarUrl) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.displayName = displayName;
        this.avatarUrl = avatarUrl;
    }


    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getDisplayName() {
        return displayName;
    }

    public void setDisplayName(String displayName) {
        this.displayName = displayName;
    }

    public String getAvatarUrl() {
        return avatarUrl;
    }

    public void setAvatarUrl(String avatarUrl) {
        this.avatarUrl = avatarUrl;
    }
}

