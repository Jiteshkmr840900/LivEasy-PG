package com.staynest.pg.repository;

import com.staynest.pg.entity.Room;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RoomRepository extends JpaRepository<Room, String> {
    List<Room> findByPropertyId(String propertyId);
}
