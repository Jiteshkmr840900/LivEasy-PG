package com.staynest.pg.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "users")
public class AppUser {

    @Id
    @Column(length = 64)
    private String id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, unique = true, length = 120)
    private String email;

    @Column(length = 40)
    private String phone;

    @JsonIgnore
    @Column(name = "password_hash", nullable = false, length = 128)
    private String passwordHash;

    @Column(nullable = false, length = 20)
    private String role = "USER"; // "ADMIN" | "PG_OWNER" | "USER"

    @Column(name = "is_active", nullable = false)
    private boolean active = true;

    @Column(name = "tenant_id", length = 64)
    private String tenantId;

    @Column(name = "admin_unique_id", unique = true, length = 32)
    private String adminUniqueId;

    @Column(name = "created_at", nullable = false, length = 20)
    private String createdAt;

    public AppUser() {}

    public AppUser(String id, String name, String email, String phone,
                   String passwordHash, String role, String tenantId, String createdAt) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.passwordHash = passwordHash;
        this.role = role;
        this.tenantId = tenantId;
        this.createdAt = createdAt;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    public String getTenantId() { return tenantId; }
    public void setTenantId(String tenantId) { this.tenantId = tenantId; }

    public String getAdminUniqueId() { return adminUniqueId; }
    public void setAdminUniqueId(String adminUniqueId) { this.adminUniqueId = adminUniqueId; }

    @com.fasterxml.jackson.annotation.JsonProperty("uniqueId")
    public String getUniqueId() { return adminUniqueId; }

    @com.fasterxml.jackson.annotation.JsonProperty("uniqueId")
    public void setUniqueId(String uniqueId) { this.adminUniqueId = uniqueId; }

    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}
