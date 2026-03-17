package com.example.table06hackathon2026.common.dto.user;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record AuthRequest(

        @NotBlank
        @Email
        String email,

        @NotBlank
        String password

) {}