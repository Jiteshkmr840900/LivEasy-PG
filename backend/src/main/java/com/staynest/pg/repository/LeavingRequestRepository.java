package com.staynest.pg.repository;

import com.staynest.pg.entity.LeavingRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LeavingRequestRepository extends JpaRepository<LeavingRequest, String> {
    List<LeavingRequest> findByTenantId(String tenantId);
    List<LeavingRequest> findByPropertyId(String propertyId);
}
