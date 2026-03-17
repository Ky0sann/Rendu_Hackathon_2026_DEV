package com.example.table06hackathon2026.common.dto.material;

import java.math.BigDecimal;

public record MaterialResponse(Long id, String name, String units, BigDecimal carbonCostKgco2eM2) {}

