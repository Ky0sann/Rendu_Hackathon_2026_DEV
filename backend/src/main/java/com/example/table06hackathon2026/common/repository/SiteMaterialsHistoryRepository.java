package com.example.table06hackathon2026.common.repository;

import com.example.table06hackathon2026.common.entity.SiteMaterialsHistoryEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SiteMaterialsHistoryRepository extends JpaRepository<SiteMaterialsHistoryEntity, Long> {
    List<SiteMaterialsHistoryEntity> findByCarbonHistoryId(Long carbonHistoryId);
}

