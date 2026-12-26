package com.staynest.pg.repository;

import com.staynest.pg.entity.RentPayment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RentPaymentRepository extends JpaRepository<RentPayment, String> {
    List<RentPayment> findByMonth(String month);
    List<RentPayment> findByTenantId(String tenantId);
}
