package com.example.table06hackathon2026.common.repository;

import com.example.table06hackathon2026.common.entity.SiteEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;


@Repository
public interface SiteRepository extends JpaRepository<SiteEntity, Long> {
    List<SiteEntity> findByUserId(Long userId);
}
