package com.example.table06hackathon2026.service;

import com.example.table06hackathon2026.common.dto.site.SiteRequest;
import com.example.table06hackathon2026.common.dto.site.SiteResponse;

import java.util.List;

public interface SiteService {

    SiteResponse createSite(SiteRequest request, Long userId);

    List<SiteResponse> getAllSites();

    SiteResponse getSiteById(Long id, Long userId);
}