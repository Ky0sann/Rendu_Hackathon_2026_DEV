package com.example.table06hackathon2026.controller;

import com.example.table06hackathon2026.common.dto.site.SiteRequest;
import com.example.table06hackathon2026.common.dto.site.SiteResponse;
import com.example.table06hackathon2026.service.impl.SiteService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/sites")
@RequiredArgsConstructor
public class SiteController {

    private final SiteService siteService;

    @PostMapping
    public SiteResponse createSite(@RequestBody SiteRequest request) {
        Long dummyUserId = 1L;
        return siteService.createSite(request, dummyUserId);
    }

    @GetMapping
    public List<SiteResponse> getAllSites() {
        return siteService.getAllSites();
    }
}
