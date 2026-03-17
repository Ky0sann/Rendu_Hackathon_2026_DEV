package com.example.table06hackathon2026.controller;

import com.example.table06hackathon2026.common.dto.site.SiteRequest;
import com.example.table06hackathon2026.common.dto.site.SiteResponse;
import com.example.table06hackathon2026.service.SiteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Objects;

@RestController
@RequestMapping("/sites")
@RequiredArgsConstructor
@Tag(name = "Sites", description = "Gestion des sites")
public class SiteController {

    private final SiteService siteService;

    @PostMapping
    @Operation(
            summary = "Création d'un site",
            description = "Crée un nouveau site pour l'utilisateur connecté",
            responses = {
                    @ApiResponse(responseCode = "200", description = "Site créé"),
                    @ApiResponse(responseCode = "400", description = "Requête invalide"),
                    @ApiResponse(responseCode = "401", description = "Non autorisé")
            }
    )
    public SiteResponse createSite(@RequestBody SiteRequest request, Authentication auth) {
        Long userId = Long.parseLong((String) Objects.requireNonNull(auth.getPrincipal()));
        return siteService.createSite(request, userId);
    }

    @GetMapping
    @Operation(
            summary = "Récupération de tous les sites",
            description = "Retourne la liste de tous les sites créés par tous les utilisateurs",
            responses = {
                    @ApiResponse(responseCode = "200", description = "Liste des sites récupérée"),
                    @ApiResponse(responseCode = "400", description = "Requête invalide"),
                    @ApiResponse(responseCode = "401", description = "Non autorisé")
            }
    )
    public List<SiteResponse> getAllSites(Authentication auth) {
        return siteService.getAllSites();
    }

    @GetMapping("/{id}")
    @Operation(
            summary = "Récupération d'un site par ID",
            description = "Retourne un site avec ses matériaux",
            responses = {
                    @ApiResponse(responseCode = "200", description = "Site trouvé"),
                    @ApiResponse(responseCode = "404", description = "Site non trouvé")
            }
    )
    public SiteResponse getSiteById(@PathVariable Long id, Authentication auth) {
        Long userId = Long.parseLong((String) auth.getPrincipal());
        return siteService.getSiteById(id, userId);
    }
}
