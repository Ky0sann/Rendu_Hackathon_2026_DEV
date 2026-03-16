package com.example.table06hackathon2026.common.dto.site;

import java.util.List;

public record SiteResponse(
        Long id,
        String name,
        String location,
        Double surface,
        Integer parkingPlace,
        Integer employeeCount,
        Integer energyConsumption,
        List<MaterialQuantity> materials
) {}