package com.example.table06hackathon2026.controller;

import com.example.table06hackathon2026.common.dto.user.AuthRequest;
import com.example.table06hackathon2026.common.dto.user.AuthResponse;
import com.example.table06hackathon2026.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.parameters.RequestBody;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
@Tag(name = "Auth", description = "Inscription et connexion")
public class AuthController {

    private final UserService userService;

    @PostMapping("/signup")
    @Operation(
            summary = "Inscription",
            description = "Crée un nouvel utilisateur et retourne un token",
            responses = {
                    @ApiResponse(responseCode = "200", description = "Utilisateur créé",
                            content = @Content(schema = @Schema(implementation = AuthResponse.class))),
                    @ApiResponse(responseCode = "400", description = "Requête invalide")
            }
    )
    public AuthResponse signup(
            @RequestBody(description = "Données d'inscription", required = true,
                    content = @Content(schema = @Schema(implementation = AuthRequest.class)))
            @org.springframework.web.bind.annotation.RequestBody AuthRequest request
    ) {
        return userService.signup(request);
    }

    @PostMapping("/login")
    @Operation(
            summary = "Connexion",
            description = "Authentifie un utilisateur et retourne un token",
            responses = {
                    @ApiResponse(responseCode = "200", description = "Connecté",
                            content = @Content(schema = @Schema(implementation = AuthResponse.class))),
                    @ApiResponse(responseCode = "401", description = "Identifiants invalides")
            }
    )
    public AuthResponse login(
            @RequestBody(description = "Identifiants", required = true,
                    content = @Content(schema = @Schema(implementation = AuthRequest.class)))
            @org.springframework.web.bind.annotation.RequestBody AuthRequest request
    ) {
        return userService.login(request);
    }
}