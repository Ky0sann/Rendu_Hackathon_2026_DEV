package com.example.table06hackathon2026.common.dto.site;

import java.util.List;

public record SiteResponse(
        Long id,
        String name,
        String location,
        String buildingType,
        Integer constructionYear,
        String certification,
        Double surface,
        Integer parkingPlace,
        Integer employeeCount,
        Double electricityKwh,
        Double gasM3,
        Double occupancyRate,
        Double carpoolingRate,
        List<MaterialQuantity> materials
) {}