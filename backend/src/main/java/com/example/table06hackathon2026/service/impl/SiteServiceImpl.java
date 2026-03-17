package com.example.table06hackathon2026.service.impl;

import com.example.table06hackathon2026.common.dto.history.MaterialSnapshotResponse;
import com.example.table06hackathon2026.common.dto.history.SiteHistoryPointResponse;
import com.example.table06hackathon2026.common.dto.site.MaterialQuantity;
import com.example.table06hackathon2026.common.dto.site.SiteRequest;
import com.example.table06hackathon2026.common.dto.site.SiteResponse;
import com.example.table06hackathon2026.common.entity.CarbonHistoryEntity;
import com.example.table06hackathon2026.common.entity.MaterialsEntity;
import com.example.table06hackathon2026.common.entity.SiteEntity;
import com.example.table06hackathon2026.common.entity.SiteMaterialsHistoryEntity;
import com.example.table06hackathon2026.common.entity.SiteMaterialsEntity;
import com.example.table06hackathon2026.common.entity.UserEntity;
import com.example.table06hackathon2026.common.repository.CarbonHistoryRepository;
import com.example.table06hackathon2026.common.repository.MaterialsRepository;
import com.example.table06hackathon2026.common.repository.SiteMaterialsHistoryRepository;
import com.example.table06hackathon2026.common.repository.SiteMaterialsRepository;
import com.example.table06hackathon2026.common.repository.SiteRepository;
import com.example.table06hackathon2026.common.repository.UserRepository;
import com.example.table06hackathon2026.service.SiteService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SiteServiceImpl implements SiteService {

    private static final double ELECTRICITY_FACTOR_T_PER_KWH = 0.00005; // 0.05 kgCO2e/kWh
    private static final double GAS_FACTOR_T_PER_M3 = 0.002; // 2 kgCO2e/m3

    private final SiteRepository siteRepository;
    private final SiteMaterialsRepository siteMaterialsRepository;
    private final MaterialsRepository materialsRepository;
    private final UserRepository userRepository;
    private final CarbonHistoryRepository carbonHistoryRepository;
    private final SiteMaterialsHistoryRepository siteMaterialsHistoryRepository;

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

        createHistorySnapshot(site, siteMaterials);

        List<MaterialQuantity> responseMaterials = siteMaterials.stream()
                .map(sm -> new MaterialQuantity(sm.getMaterials().getId(), sm.getQuantity()))
                .toList();

        return buildResponse(site, responseMaterials);
    }

    @Override
    @Transactional
    public SiteResponse updateSite(Long siteId, SiteRequest request, Long userId) {
        SiteEntity site = siteRepository.findById(siteId)
                .orElseThrow(() -> new RuntimeException("Site not found"));

        // (Optionnel) Vérification d'appartenance
        if (site.getUser() == null || site.getUser().getId() == null || !site.getUser().getId().equals(userId)) {
            throw new RuntimeException("Forbidden");
        }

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

        // Remplacer les matériaux du site
        siteMaterialsRepository.deleteBySiteId(site.getId());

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

        createHistorySnapshot(site, siteMaterials);

        List<MaterialQuantity> responseMaterials = siteMaterials.stream()
                .map(sm -> new MaterialQuantity(sm.getMaterials().getId(), sm.getQuantity()))
                .toList();

        return buildResponse(site, responseMaterials);
    }

    @Override
    public List<SiteResponse> getAllSites(Long userId) {

        return siteRepository.findByUserId(userId)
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

        if (site.getUser() == null || site.getUser().getId() == null || !site.getUser().getId().equals(userId)) {
            throw new RuntimeException("Forbidden");
        }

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

    @Override
    public List<SiteHistoryPointResponse> getSiteHistory(Long siteId, Long userId) {
        SiteEntity site = siteRepository.findById(siteId)
                .orElseThrow(() -> new RuntimeException("Site not found"));

        if (site.getUser() == null || site.getUser().getId() == null || !site.getUser().getId().equals(userId)) {
            throw new RuntimeException("Forbidden");
        }

        return carbonHistoryRepository.findBySiteIdOrderByCalculatedAtAsc(siteId).stream()
                .map(ch -> {
                    List<MaterialSnapshotResponse> mats = siteMaterialsHistoryRepository.findByCarbonHistoryId(ch.getId()).stream()
                            .map(hm -> new MaterialSnapshotResponse(
                                    hm.getMaterials().getId(),
                                    hm.getMaterials().getName(),
                                    hm.getMaterials().getUnits(),
                                    hm.getMaterials().getCarbonCostKgco2eM2(),
                                    hm.getQuantity()
                            ))
                            .toList();

                    return new SiteHistoryPointResponse(
                            ch.getId(),
                            ch.getCalculatedAt(),
                            ch.getConstructionCo2(),
                            ch.getOperationCo2(),
                            ch.getTotalCo2(),
                            mats
                    );
                })
                .toList();
    }

    private void createHistorySnapshot(SiteEntity site, List<SiteMaterialsEntity> siteMaterials) {
        double constructionT = computeConstructionT(siteMaterials);
        double operationT = computeOperationT(site);
        double totalT = constructionT + operationT;

        CarbonHistoryEntity history = new CarbonHistoryEntity();
        history.setSite(site);
        history.setConstructionCo2(constructionT);
        history.setOperationCo2(operationT);
        history.setTotalCo2(totalT);
        history.setCalculatedAt(Instant.now());

        CarbonHistoryEntity saved = carbonHistoryRepository.save(history);

        List<SiteMaterialsHistoryEntity> historyMaterials = new ArrayList<>();
        for (SiteMaterialsEntity sm : siteMaterials) {
            SiteMaterialsHistoryEntity h = new SiteMaterialsHistoryEntity();
            h.setCarbonHistory(saved);
            h.setMaterials(sm.getMaterials());
            h.setQuantity(sm.getQuantity());
            historyMaterials.add(h);
        }
        siteMaterialsHistoryRepository.saveAll(historyMaterials);
    }

    private double computeConstructionT(List<SiteMaterialsEntity> siteMaterials) {
        double kg = 0.0;
        for (SiteMaterialsEntity sm : siteMaterials) {
            BigDecimal factor = sm.getMaterials() != null ? sm.getMaterials().getCarbonCostKgco2eM2() : null;
            double qty = sm.getQuantity() != null ? sm.getQuantity() : 0.0;
            if (factor == null) continue;
            kg += factor.doubleValue() * qty;
        }
        return Math.max(kg / 1000.0, 0.0);
    }

    private double computeOperationT(SiteEntity site) {
        double electricity = site.getElectricityKwh() != null ? site.getElectricityKwh() : 0.0;
        double gas = site.getGasM3() != null ? site.getGasM3() : 0.0;
        return Math.max(electricity * ELECTRICITY_FACTOR_T_PER_KWH + gas * GAS_FACTOR_T_PER_M3, 0.0);
    }
}