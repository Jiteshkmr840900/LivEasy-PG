package com.staynest.pg.repository;

import com.staynest.pg.entity.BookingRequest;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookingRequestRepository extends JpaRepository<BookingRequest, String> {
}
