package com.example.table06hackathon2026.service;

import com.example.table06hackathon2026.common.dto.user.AuthRequest;
import com.example.table06hackathon2026.common.dto.user.AuthResponse;
import jakarta.servlet.http.HttpServletResponse;

public interface UserService {
    AuthResponse signup(AuthRequest request, HttpServletResponse response);
    AuthResponse login(AuthRequest request, HttpServletResponse response);
}
