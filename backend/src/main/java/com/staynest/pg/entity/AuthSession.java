package com.staynest.pg.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "auth_sessions")
public class AuthSession {

    @Id
    @Column(length = 96)
    private String token;

    @Column(name = "user_id", nullable = false, length = 64)
    private String userId;

    @Column(nullable = false, length = 20)
    private String role;

    @Column(name = "created_at", nullable = false, length = 30)
    private String createdAt;

    public AuthSession() {}

    public AuthSession(String token, String userId, String role, String createdAt) {
        this.token = token;
        this.userId = userId;
        this.role = role;
        this.createdAt = createdAt;
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}
