package com.staynest.pg.repository;

import com.staynest.pg.entity.Tenant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TenantRepository extends JpaRepository<Tenant, String> {
    List<Tenant> findByRoomIdAndStatus(String roomId, String status);
    List<Tenant> findByStatus(String status);
}
