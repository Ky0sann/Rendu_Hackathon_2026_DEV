package com.example.table06hackathon2026.common.repository;

import com.example.table06hackathon2026.common.entity.MaterialsEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface MaterialsRepository extends JpaRepository<MaterialsEntity, Long> {
    Optional<MaterialsEntity> findByName(String name);
    Optional<MaterialsEntity> findByNameIgnoreCase(String name);
}