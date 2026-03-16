package com.example.table06hackathon2026.service.impl;

import com.example.table06hackathon2026.common.dto.site.MaterialQuantity;
import com.example.table06hackathon2026.common.dto.site.SiteRequest;
import com.example.table06hackathon2026.common.dto.site.SiteResponse;
import com.example.table06hackathon2026.common.entity.MaterialsEntity;
import com.example.table06hackathon2026.common.entity.SiteEntity;
import com.example.table06hackathon2026.common.entity.SiteMaterialsEntity;
import com.example.table06hackathon2026.common.repository.MaterialsRepository;
import com.example.table06hackathon2026.common.repository.SiteMaterialsRepository;
import com.example.table06hackathon2026.common.repository.SiteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SiteService {

    private final SiteRepository siteRepository;
    private final SiteMaterialsRepository siteMaterialsRepository;
    private final MaterialsRepository materialsRepository;

    @Transactional
    public SiteResponse createSite(SiteRequest request, Long userId) {

        SiteEntity site = new SiteEntity();
        site.setName(request.name());
        site.setLocation(request.location());
        site.setSurface(request.surface());
        site.setParkingPlace(request.parkingPlace());
        site.setEmployeeCount(request.employeeCount());
        site.setEnergyConsumption(request.energyConsumption());
        siteRepository.save(site);

        List<SiteMaterialsEntity> siteMaterials = request.materials().stream().map(mq -> {
            MaterialsEntity material = materialsRepository.findById(mq.materialId())
                    .orElseThrow(() -> new RuntimeException("Material not found: " + mq.materialId()));
            SiteMaterialsEntity sme = new SiteMaterialsEntity();
            sme.setSite(site);
            sme.setMaterials(material);
            sme.setQuantity(mq.quantity());
            return siteMaterialsRepository.save(sme);
        }).collect(Collectors.toList());

        List<MaterialQuantity> responseMaterials = siteMaterials.stream()
                .map(sm -> new MaterialQuantity(sm.getMaterials().getId(), sm.getQuantity()))
                .collect(Collectors.toList());

        return new SiteResponse(
                site.getId(),
                site.getName(),
                site.getLocation(),
                site.getSurface(),
                site.getParkingPlace(),
                site.getEmployeeCount(),
                site.getEnergyConsumption(),
                responseMaterials
        );
    }

    public List<SiteResponse> getAllSites() {
        return siteRepository.findAll().stream().map(site -> {
            List<MaterialQuantity> materials = siteMaterialsRepository.findBySiteId(site.getId())
                    .stream()
                    .map(sm -> new MaterialQuantity(sm.getMaterials().getId(), sm.getQuantity()))
                    .collect(Collectors.toList());
            return new SiteResponse(site.getId(), site.getName(), site.getLocation(),
                    site.getSurface(), site.getParkingPlace(), site.getEmployeeCount(),
                    site.getEnergyConsumption(), materials);
        }).collect(Collectors.toList());
    }
}
