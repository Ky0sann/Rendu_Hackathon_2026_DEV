package com.example.table06hackathon2026.service;

import com.example.table06hackathon2026.common.dto.site.SiteRequest;
import com.example.table06hackathon2026.common.dto.site.SiteResponse;
import com.example.table06hackathon2026.common.dto.history.SiteHistoryPointResponse;

import java.util.List;

public interface SiteService {

    SiteResponse createSite(SiteRequest request, Long userId);

    SiteResponse updateSite(Long siteId, SiteRequest request, Long userId);

    List<SiteResponse> getAllSites(Long userId);

    SiteResponse getSiteById(Long id, Long userId);

    List<SiteHistoryPointResponse> getSiteHistory(Long siteId, Long userId);
}