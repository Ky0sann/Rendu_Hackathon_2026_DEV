package com.example.table06hackathon2026.service.impl;

import com.example.table06hackathon2026.common.dto.site.MaterialQuantity;
import com.example.table06hackathon2026.common.dto.site.SiteRequest;
import com.example.table06hackathon2026.common.dto.site.SiteResponse;
import com.example.table06hackathon2026.common.entity.MaterialsEntity;
import com.example.table06hackathon2026.common.entity.SiteEntity;
import com.example.table06hackathon2026.common.entity.SiteMaterialsEntity;
import com.example.table06hackathon2026.common.entity.UserEntity;
import com.example.table06hackathon2026.common.repository.MaterialsRepository;
import com.example.table06hackathon2026.common.repository.SiteMaterialsRepository;
import com.example.table06hackathon2026.common.repository.SiteRepository;
import com.example.table06hackathon2026.common.repository.UserRepository;
import com.example.table06hackathon2026.service.SiteService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SiteServiceImpl implements SiteService {

    private final SiteRepository siteRepository;
    private final SiteMaterialsRepository siteMaterialsRepository;
    private final MaterialsRepository materialsRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public SiteResponse createSite(SiteRequest request, Long userId) {

        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        SiteEntity site = new SiteEntity();
        site.setUser(user);
        site.setName(request.name());
        site.setLocation(request.location());
        site.setSurface(request.surfaceM2());
        site.setParkingPlace(request.parkingSpaces());
        site.setEmployeeCount(request.employees());
        site.setEnergyConsumption(request.electricityKwh() != null ? request.electricityKwh().intValue() : null);
        site.setBuildingType(request.buildingType());
        site.setConstructionYear(request.constructionYear());
        site.setCertification(request.certification());
        site.setOccupancyRate(request.occupancyRate());
        site.setElectricityKwh(request.electricityKwh());
        site.setGasM3(request.gasM3());
        site.setCarpoolingRate(request.carpoolingRate());

        siteRepository.save(site);

        List<SiteMaterialsEntity> siteMaterials = request.materials().stream().map(mr -> {
            MaterialsEntity material = materialsRepository.findByNameIgnoreCase(mr.name())
                    .orElseGet(() -> {
                        MaterialsEntity newMaterial = new MaterialsEntity();
                        newMaterial.setName(mr.name());
                        newMaterial.setUnits(mr.unit() != null ? mr.unit() : "unit");
                        return materialsRepository.save(newMaterial);
                    });

            SiteMaterialsEntity sme = new SiteMaterialsEntity();
            sme.setSite(site);
            sme.setMaterials(material);
            sme.setQuantity(mr.quantity());

            return siteMaterialsRepository.save(sme);
        }).toList();

        List<MaterialQuantity> responseMaterials = siteMaterials.stream()
                .map(sm -> new MaterialQuantity(sm.getMaterials().getId(), sm.getQuantity()))
                .toList();

        return buildResponse(site, responseMaterials);
    }

    @Override
    public List<SiteResponse> getAllSites() {

        return siteRepository.findAll()
                .stream()
                .map(site -> {
                    List<MaterialQuantity> materials = siteMaterialsRepository.findBySiteId(site.getId())
                            .stream()
                            .map(sm -> new MaterialQuantity(sm.getMaterials().getId(), sm.getQuantity()))
                            .toList();

                    return buildResponse(site, materials);
                })
                .toList();
    }

    private SiteResponse buildResponse(SiteEntity site, List<MaterialQuantity> materials) {
        return new SiteResponse(
                site.getId(),
                site.getName(),
                site.getLocation(),
                site.getBuildingType(),
                site.getConstructionYear(),
                site.getCertification(),
                site.getSurface(),
                site.getParkingPlace(),
                site.getEmployeeCount(),
                site.getElectricityKwh(),
                site.getGasM3(),
                site.getOccupancyRate(),
                site.getCarpoolingRate(),
                materials
        );
    }

    @Override
    public SiteResponse getSiteById(Long id, Long userId) {

        SiteEntity site = siteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Site not found"));

        List<MaterialQuantity> materials = siteMaterialsRepository.findBySiteId(site.getId())
                .stream()
                .map(sm -> new MaterialQuantity(
                        sm.getMaterials().getId(),
                        sm.getQuantity()
                ))
                .toList();

        return new SiteResponse(
                site.getId(),
                site.getName(),
                site.getLocation(),
                site.getBuildingType(),
                site.getConstructionYear(),
                site.getCertification(),
                site.getSurface(),
                site.getParkingPlace(),
                site.getEmployeeCount(),
                site.getElectricityKwh(),
                site.getGasM3(),
                site.getOccupancyRate(),
                site.getCarpoolingRate(),
                materials
        );
    }

}