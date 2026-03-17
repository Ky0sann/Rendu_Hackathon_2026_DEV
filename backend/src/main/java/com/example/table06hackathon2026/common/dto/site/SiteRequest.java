package com.example.table06hackathon2026.common.dto.site;

import java.util.List;

public record SiteRequest(
        String name,
        String location,
        String buildingType,
        Integer constructionYear,
        String certification,
        Double surfaceM2,
        Integer employees,
        Double occupancyRate,
        Double electricityKwh,
        Double gasM3,
        Integer parkingSpaces,
        Double carpoolingRate,
        List<MaterialRequest> materials
) {}

