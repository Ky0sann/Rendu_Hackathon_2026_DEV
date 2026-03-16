package com.example.table06hackathon2026.service;

import com.example.table06hackathon2026.common.dto.user.AuthRequest;
import com.example.table06hackathon2026.common.dto.user.AuthResponse;

public interface UserService {
    AuthResponse signup(AuthRequest request);
    AuthResponse login(AuthRequest request);
}
