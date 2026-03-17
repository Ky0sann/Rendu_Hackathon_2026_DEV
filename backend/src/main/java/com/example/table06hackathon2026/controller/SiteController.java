package com.example.table06hackathon2026.controller;

import com.example.table06hackathon2026.common.dto.site.SiteRequest;
import com.example.table06hackathon2026.common.dto.site.SiteResponse;
import com.example.table06hackathon2026.service.SiteService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Objects;

@RestController
@RequestMapping("/sites")
@RequiredArgsConstructor
public class SiteController {

    private final SiteService siteService;

    @PostMapping
    public SiteResponse createSite(@RequestBody SiteRequest request, Authentication auth) {
        Long userId = Long.parseLong((String) Objects.requireNonNull(auth.getPrincipal()));
        return siteService.createSite(request, userId);
    }

    @GetMapping
    public List<SiteResponse> getAllSites(Authentication auth) {
        return siteService.getAllSites();
    }
}
