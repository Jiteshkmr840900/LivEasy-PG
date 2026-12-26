package com.staynest.pg.repository;

import com.staynest.pg.entity.AuthSession;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AuthSessionRepository extends JpaRepository<AuthSession, String> {
    List<AuthSession> findByUserId(String userId);
    void deleteByUserId(String userId);
}
