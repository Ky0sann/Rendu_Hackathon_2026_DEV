package com.example.table06hackathon2026.common.repository;

import com.example.table06hackathon2026.common.entity.SiteEntity;
import com.example.table06hackathon2026.common.entity.SiteMaterialsEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SiteMaterialsRepository extends JpaRepository<SiteMaterialsEntity, Integer> {
    List<SiteMaterialsEntity> findBySiteId(Long siteId);
    void deleteBySiteId(Long siteId);
}
