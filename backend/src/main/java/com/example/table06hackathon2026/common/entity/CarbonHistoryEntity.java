package com.example.table06hackathon2026.common.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Entity
@Table(name = "carbon_history")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CarbonHistoryEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "site")
    private SiteEntity site;

    @Column(name = "construction_co2")
    private Double constructionCo2;

    @Column(name = "operation_co2")
    private Double operationCo2;

    @Column(name = "total_co2")
    private Double totalCo2;

    @Column(name = "calculated_at")
    private Instant calculatedAt;
}
