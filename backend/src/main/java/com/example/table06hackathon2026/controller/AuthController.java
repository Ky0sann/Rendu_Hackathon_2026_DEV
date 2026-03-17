package com.example.table06hackathon2026.controller;

import com.example.table06hackathon2026.common.dto.user.AuthRequest;
import com.example.table06hackathon2026.common.dto.user.AuthResponse;
import com.example.table06hackathon2026.service.UserService;
import jakarta.servlet.http.HttpServletResponse;
import io.swagger.v3.oas.annotations.Operation;
import org.springframework.web.bind.annotation.RequestBody;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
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
                    @ApiResponse(responseCode = "200", description = "Utilisateur créé"),
                    @ApiResponse(responseCode = "400", description = "Requête invalide")
            }
    )
    public ResponseEntity<AuthResponse> signup(@Valid @RequestBody AuthRequest request, HttpServletResponse response) {
        System.out.println(request);
        return ResponseEntity.ok(userService.signup(request, response));
    }

    @PostMapping("/login")
    @Operation(
            summary = "Connexion",
            description = "Authentifie un utilisateur et retourne un token",
            responses = {
                    @ApiResponse(responseCode = "200", description = "Connecté"),
                    @ApiResponse(responseCode = "401", description = "Identifiants invalides")
            }
    )
    public ResponseEntity<AuthResponse> login(@RequestBody AuthRequest request, HttpServletResponse response) {
        return ResponseEntity.ok(userService.login(request, response));
    }
}