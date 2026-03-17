package com.example.table06hackathon2026.common.dto.history;

import java.time.Instant;
import java.util.List;

public record SiteHistoryPointResponse(
        Long id,
        Instant calculatedAt,
        Double constructionCo2,
        Double operationCo2,
        Double totalCo2,
        List<MaterialSnapshotResponse> materials
) {}

