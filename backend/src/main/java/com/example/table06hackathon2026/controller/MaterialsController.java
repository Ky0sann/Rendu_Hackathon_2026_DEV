package com.example.table06hackathon2026.controller;

import com.example.table06hackathon2026.common.dto.material.MaterialResponse;
import com.example.table06hackathon2026.common.repository.MaterialsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/materials")
@RequiredArgsConstructor
public class MaterialsController {

    private final MaterialsRepository materialsRepository;

    @GetMapping
    public List<MaterialResponse> list() {
        return materialsRepository.findAll().stream()
                .map(m -> new MaterialResponse(m.getId(), m.getName(), m.getUnits(), m.getCarbonCostKgco2eM2()))
                .toList();
    }
}

