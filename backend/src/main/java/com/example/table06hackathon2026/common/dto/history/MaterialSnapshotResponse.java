package com.example.table06hackathon2026.common.dto.history;

import java.math.BigDecimal;

public record MaterialSnapshotResponse(
        Long materialId,
        String name,
        String units,
        BigDecimal carbonCostKgco2eM2,
        Double quantity
) {}

