package com.example.table06hackathon2026.service.impl;

import com.example.table06hackathon2026.common.dto.user.AuthRequest;
import com.example.table06hackathon2026.common.dto.user.AuthResponse;
import com.example.table06hackathon2026.common.entity.UserEntity;
import com.example.table06hackathon2026.common.repository.UserRepository;
import com.example.table06hackathon2026.common.utils.JwtUtil;
import com.example.table06hackathon2026.service.UserService;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;
    private final PasswordEncoder passwordEncoder;

    @Override
    public AuthResponse signup(AuthRequest request, HttpServletResponse response) {
        if (request.email() == null || request.email().isBlank()) {
            throw new RuntimeException("Email is required");
        }

        if (userRepository.findByEmail(request.email()).isPresent()) {
            throw new RuntimeException("Email already exists");
        }

        UserEntity user = new UserEntity();
        user.setEmail(request.email());
        user.setPassword(passwordEncoder.encode(request.password()));

        userRepository.save(user);

        String token = jwtUtil.generateToken(user.getId().toString());

        JwtUtil.attachTokenCookie(response, token, false);

        return new AuthResponse(token);
    }

    @Override
    public AuthResponse login(AuthRequest request, HttpServletResponse response) {
        UserEntity user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new RuntimeException("Invalid credentials"));

        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new RuntimeException("Invalid credentials");
        }

        String token = jwtUtil.generateToken(user.getId().toString());

        JwtUtil.attachTokenCookie(response, token, false);

        return new AuthResponse(token);
    }
}
