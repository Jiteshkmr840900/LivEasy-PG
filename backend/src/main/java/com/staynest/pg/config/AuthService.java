package com.staynest.pg.config;

import com.staynest.pg.entity.AppUser;
import com.staynest.pg.entity.AuthSession;
import com.staynest.pg.repository.AppUserRepository;
import com.staynest.pg.repository.AuthSessionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

@Service
public class AuthService {

    private final AuthSessionRepository sessionRepo;
    private final AppUserRepository userRepo;

    public AuthService(AuthSessionRepository sessionRepo, AppUserRepository userRepo) {
        this.sessionRepo = sessionRepo;
        this.userRepo = userRepo;
    }

    public static String normalizeRole(String raw) {
        if (raw == null) return "USER";
        String upper = raw.trim().toUpperCase();
        if ("OWNER".equals(upper) || "PG_OWNER".equals(upper)) return "PG_OWNER";
        if ("ADMIN".equals(upper)) return "ADMIN";
        return "USER";
    }

    public String createSession(AppUser user) {
        String token = UUID.randomUUID().toString().replace("-", "")
                + UUID.randomUUID().toString().replace("-", "").substring(0, 16);
        sessionRepo.save(new AuthSession(token, user.getId(), normalizeRole(user.getRole()), Instant.now().toString()));
        return token;
    }

    public Optional<AppUser> resolveUserFromHeader(String authHeader) {
        if (authHeader == null || authHeader.isBlank()) return Optional.empty();
        String token = authHeader.startsWith("Bearer ") ? authHeader.substring(7).trim() : authHeader.trim();
        if (token.isEmpty()) return Optional.empty();

        return sessionRepo.findById(token)
                .flatMap(session -> userRepo.findById(session.getUserId()))
                .filter(AppUser::isActive);
    }

    @Transactional
    public void revokeUserSessions(String userId) {
        sessionRepo.deleteByUserId(userId);
    }

    public void revokeToken(String authHeader) {
        if (authHeader == null || authHeader.isBlank()) return;
        String token = authHeader.startsWith("Bearer ") ? authHeader.substring(7).trim() : authHeader.trim();
        if (!token.isEmpty()) {
            sessionRepo.deleteById(token);
        }
    }
}
