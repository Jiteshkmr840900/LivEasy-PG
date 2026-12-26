package com.staynest.pg.repository;

import com.staynest.pg.entity.AppUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AppUserRepository extends JpaRepository<AppUser, String> {
    Optional<AppUser> findByEmailIgnoreCase(String email);
    Optional<AppUser> findByAdminUniqueIdIgnoreCase(String adminUniqueId);
}
