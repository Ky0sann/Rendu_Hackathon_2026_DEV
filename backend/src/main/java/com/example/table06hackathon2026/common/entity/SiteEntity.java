package com.example.table06hackathon2026.common.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Entity
@Table(name = "sites")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class SiteEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(nullable = false, length = 255, name="name")
    private String name;

    @Column(length = 255, name="location")
    private String location;

    @Column(nullable = false, name="surface")
    private Double surface;

    @Column(name="parking_place")
    private Integer parkingPlace;

    @Column(name="employee_count")
    private Integer employeeCount;

    @Column(name="energy_consumption")
    private Integer energyConsumption;

    @Column(name="building_type", length = 100)
    private String buildingType;

    @Column(name="construction_year")
    private Integer constructionYear;

    @Column(name="certification", length = 100)
    private String certification;

    @Column(name="occupancy_rate")
    private Double occupancyRate;

    @Column(name="electricity_kwh")
    private Double electricityKwh;

    @Column(name="gas_m3")
    private Double gasM3;

    @Column(name="carpooling_rate")
    private Double carpoolingRate;

    @Column(name="created_at")
    private Instant createdAt;

    @Column(name="updated_at")
    private Instant updatedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name="user_id")
    private UserEntity user;

    @PrePersist
    protected void onCreate() {
        this.createdAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }


}
