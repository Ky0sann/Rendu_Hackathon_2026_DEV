package com.example.table06hackathon2026.common.repository;

import com.example.table06hackathon2026.common.entity.CarbonHistoryEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CarbonHistoryRepository extends JpaRepository<CarbonHistoryEntity, Long> {
    List<CarbonHistoryEntity> findBySiteIdOrderByCalculatedAtAsc(Long siteId);
}

