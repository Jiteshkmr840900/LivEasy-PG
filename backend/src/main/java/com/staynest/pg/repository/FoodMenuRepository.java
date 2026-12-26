package com.staynest.pg.repository;

import com.staynest.pg.entity.FoodMenuItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FoodMenuRepository extends JpaRepository<FoodMenuItem, String> {
    List<FoodMenuItem> findAllByOrderByDayOrderAsc();
}
