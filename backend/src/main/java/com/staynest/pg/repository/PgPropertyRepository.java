package com.staynest.pg.repository;

import com.staynest.pg.entity.PgProperty;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PgPropertyRepository extends JpaRepository<PgProperty, String> {
}
