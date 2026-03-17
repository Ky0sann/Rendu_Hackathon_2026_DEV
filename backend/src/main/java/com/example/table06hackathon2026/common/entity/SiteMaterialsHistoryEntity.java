package com.example.table06hackathon2026.common.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Entity
@Table(name = "site_materials_history")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class SiteMaterialsHistoryEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "carbon_history_id", nullable = false)
    private CarbonHistoryEntity carbonHistory;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "materials_id", nullable = false)
    private MaterialsEntity materials;

    @Column(nullable = false)
    private Double quantity;

    @Column(name = "created_at")
    private Instant createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = Instant.now();
    }
}

