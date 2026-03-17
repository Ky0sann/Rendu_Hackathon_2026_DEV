import { AppShell } from "../components/appShell.js";
import { materialsService, sitesService } from "../api.js";
import { navigate } from "../router.js";

const editState = {
  loading: true,
  error: "",
  sites: [],
  selectedSiteId: null,
  materialsCatalog: [],
  materialById: new Map(),
  form: null,
};

export function SiteEditPage() {
  setTimeout(() => loadEdit(), 0);
  return renderShell();
}

async function loadEdit() {
  editState.loading = true;
  editState.error = "";
  rerender();

  try {
    const [sites, materials] = await Promise.all([sitesService.list(), materialsService.list()]);
    editState.sites = sites || [];
    editState.materialsCatalog = materials || [];
    editState.materialById = new Map((editState.materialsCatalog || []).map((m) => [Number(m.id), m]));

    const preferred = Number(localStorage.getItem("editSiteId") || 0) || null;
    editState.selectedSiteId = preferred ?? (editState.sites[0]?.id ?? null);

    if (editState.selectedSiteId != null) {
      const site = await sitesService.getById(editState.selectedSiteId);
      editState.form = buildFormFromSite(site);
    }

    editState.loading = false;
    rerender();
  } catch (e) {
    editState.loading = false;
    editState.error = e?.message || "Impossible de charger le site";
    rerender();
  }
}

function rerender() {
  const root = document.getElementById("app");
  if (!root) return;
  root.innerHTML = renderShell();

  window.editSelectSite = selectSite;
  window.editUpdateField = updateField;
  window.editAddMaterial = addMaterial;
  window.editRemoveMaterial = removeMaterial;
  window.editSelectMaterial = selectMaterial;
  window.editUpdateMaterialQty = updateMaterialQty;
  window.editSubmit = submit;
  window.navigate = navigate;
}

function renderShell() {
  const selected = (editState.sites || []).find((s) => s.id === editState.selectedSiteId);
  const selectedLabel = selected ? `${selected.name || `Site #${selected.id}`}${selected.location ? ` · ${selected.location}` : ""}` : "";

  const topbarRight = `
    <div style="margin-left:auto;display:flex;gap:8px;align-items:center;">
      <span style="font-size:12px;color:var(--text-muted);font-weight:700;">${escapeHtml(selectedLabel)}</span>
      <button class="btn btn-outline btn-sm" type="button" onclick="window.navigate('/dashboard')" ${editState.loading ? "disabled" : ""}>Annuler</button>
      <button class="btn btn-green btn-sm" type="button" onclick="window.editSubmit()" ${editState.loading ? "disabled" : ""}>💾 Enregistrer</button>
    </div>
  `;

  const contentHtml = `
    ${editState.error ? `<div class="card" style="padding:14px 16px;border-left:4px solid var(--red);margin-bottom:16px;color:var(--red);font-weight:700;">Erreur backend: ${escapeHtml(editState.error)}</div>` : ""}
    <div class="edit-grid">
      <div class="form-section-card">
        <div class="form-section-header">
          <div class="form-section-icon">🏢</div>
          <div>
            <div class="form-section-title">Modifier un site</div>
            <div class="field-hint" style="margin-top:2px;">Chaque enregistrement crée un snapshot dans l'historique.</div>
          </div>
          <div style="margin-left:auto;min-width:320px;">
            <select class="field-select" onchange="window.editSelectSite(this.value)" ${editState.loading ? "disabled" : ""}>
              ${(editState.sites || []).map((s) => `<option value="${s.id}" ${String(s.id) === String(editState.selectedSiteId) ? "selected" : ""}>${escapeHtml(s.name || `Site #${s.id}`)}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="form-section-body">
          ${editState.loading ? `<div class="placeholder-text">Chargement…</div>` : editState.form ? renderForm(editState.form) : `<div class="placeholder-text">Aucun site à éditer.</div>`}
        </div>
      </div>

      <div class="card edit-aside">
        <div class="chart-header">
          <div>
            <div class="chart-title">Conseils</div>
            <div class="chart-subtitle">Pour une édition propre</div>
          </div>
        </div>
        <div class="chart-area">
          <div class="reco-item" style="margin-bottom:10px;">
            <div class="reco-icon" style="background:#ebf8ff;">🕒</div>
            <div>
              <div class="reco-title">Historisation automatique</div>
              <div class="reco-desc">Enregistrer crée une nouvelle version datée (visible dans Historique).</div>
            </div>
          </div>
          <div class="reco-item" style="margin-bottom:10px;">
            <div class="reco-icon" style="background:#f0fff4;">🏗️</div>
            <div>
              <div class="reco-title">Matériaux</div>
              <div class="reco-desc">Sélectionne un matériau de la base, puis ajuste la quantité.</div>
            </div>
          </div>
          <div class="reco-item">
            <div class="reco-icon" style="background:#fff5f5;">⚠️</div>
            <div>
              <div class="reco-title">Validation</div>
              <div class="reco-desc">Des champs vides seront envoyés à 0. Vérifie avant d'enregistrer.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  return AppShell({
    activePath: "/sites/modifier",
    title: "Modifier un site",
    breadcrumb: `Mes sites › <span>Modification</span>`,
    topbarRight,
    contentHtml,
  });
}

function renderForm(form) {
  return `
    <div class="edit-section">
      <div class="section-label">Informations générales</div>
      <div class="form-row form-row-2">
        ${field("Nom du site", "name", form.name)}
        ${field("Localisation", "location", form.location)}
      </div>
      <div class="form-row form-row-3">
        ${field("Type de bâtiment", "buildingType", form.buildingType)}
        ${field("Année de construction", "constructionYear", form.constructionYear)}
        ${field("Certification", "certification", form.certification)}
      </div>
    </div>

    <div class="edit-section">
      <div class="section-label">Surface & Occupation</div>
      <div class="form-row form-row-3">
        ${fieldNumber("Surface (m²)", "surfaceM2", form.surfaceM2)}
        ${fieldNumber("Employés (ETP)", "employees", form.employees)}
        ${fieldNumber("Taux d'occupation (%)", "occupancyRate", form.occupancyRate)}
      </div>
    </div>

    <div class="edit-section">
      <div class="section-label">Énergie & Parking</div>
      <div class="form-row form-row-2">
        ${fieldNumber("Électricité (kWh)", "electricityKwh", form.electricityKwh)}
        ${fieldNumber("Gaz (m³)", "gasM3", form.gasM3)}
      </div>
      <div class="form-row form-row-2">
        ${fieldNumber("Places de parking", "parkingSpaces", form.parkingSpaces)}
        ${fieldNumber("Taux covoiturage (%)", "carpoolingRate", form.carpoolingRate)}
      </div>
    </div>

    <div class="edit-section">
      <div class="section-label">Matériaux</div>
      ${(form.materials || []).length
        ? (form.materials || []).map((m, idx) => materialRow(m, idx)).join("")
        : `<div class="placeholder-text">Aucun matériau.</div>`
      }
      <div style="margin-top:10px;display:flex;gap:10px;align-items:center;">
        <button class="btn btn-green btn-sm" type="button" onclick="window.editAddMaterial()">+ Ajouter un matériau</button>
        <span class="field-hint">Les unités sont imposées par la base matériaux.</span>
      </div>
    </div>
  `;
}

function field(label, key, value) {
  return `
    <div class="field-group">
      <div class="field-label">${escapeHtml(label)}</div>
      <input class="field-input" value="${escapeHtml(value ?? "")}" onchange="window.editUpdateField('${key}', this.value)" />
    </div>
  `;
}

function fieldNumber(label, key, value) {
  return `
    <div class="field-group">
      <div class="field-label">${escapeHtml(label)}</div>
      <input class="field-input" type="number" value="${escapeHtml(value ?? "")}" onchange="window.editUpdateField('${key}', this.value)" />
    </div>
  `;
}

function materialRow(m, idx) {
  const unit = m.units || "";
  return `
    <div class="form-row form-row-3" style="grid-template-columns:1.2fr 1fr 0.7fr; margin-bottom:10px;">
      <div class="field-group">
        <div class="field-label">Matériau</div>
        <select class="field-select" onchange="window.editSelectMaterial(${idx}, this.value)">
          <option value="">Sélectionner…</option>
          ${(editState.materialsCatalog || [])
            .map((opt) => `<option value="${opt.id}" ${String(opt.id) === String(m.materialId) ? "selected" : ""}>${escapeHtml(opt.name)}</option>`)
            .join("")}
        </select>
      </div>
      <div class="field-group">
        <div class="field-label">Quantité</div>
        <input class="field-input" type="number" value="${escapeHtml(m.quantity ?? "")}" onchange="window.editUpdateMaterialQty(${idx}, this.value)" />
      </div>
      <div class="field-group">
        <div class="field-label">Unité</div>
        <input class="field-input" value="${escapeHtml(unit)}" disabled />
      </div>
    </div>
    <div style="display:flex;justify-content:flex-end;margin-top:-6px;margin-bottom:10px;">
      <button class="btn btn-outline btn-sm" type="button" onclick="window.editRemoveMaterial(${idx})">Supprimer</button>
    </div>
  `;
}

function selectSite(rawId) {
  const id = rawId ? Number(rawId) : null;
  editState.selectedSiteId = Number.isFinite(id) ? id : null;
  localStorage.setItem("editSiteId", String(editState.selectedSiteId || ""));
  loadSelectedSite();
}

async function loadSelectedSite() {
  if (editState.selectedSiteId == null) return;
  editState.loading = true;
  rerender();
  try {
    const site = await sitesService.getById(editState.selectedSiteId);
    editState.form = buildFormFromSite(site);
    editState.loading = false;
  } catch (e) {
    editState.loading = false;
    editState.error = e?.message || "Impossible de charger le site";
  }
  rerender();
}

function buildFormFromSite(site) {
  const mats = (site.materials || []).map((m) => {
    const opt = editState.materialById.get(Number(m.materialId));
    return {
      materialId: Number(m.materialId) || "",
      name: opt?.name || "",
      units: opt?.units || "",
      quantity: m.quantity ?? "",
    };
  });

  return {
    name: site.name || "",
    location: site.location || "",
    buildingType: site.buildingType || "",
    constructionYear: site.constructionYear ?? "",
    certification: site.certification || "",
    surfaceM2: site.surface ?? "",
    employees: site.employeeCount ?? "",
    occupancyRate: site.occupancyRate ?? "",
    electricityKwh: site.electricityKwh ?? "",
    gasM3: site.gasM3 ?? "",
    parkingSpaces: site.parkingPlace ?? "",
    carpoolingRate: site.carpoolingRate ?? "",
    materials: mats,
  };
}

function updateField(key, value) {
  if (!editState.form) return;
  editState.form[key] = value;
}

function addMaterial() {
  if (!editState.form) return;
  editState.form.materials.push({ materialId: "", name: "", units: "", quantity: "" });
  rerender();
}

function removeMaterial(idx) {
  if (!editState.form) return;
  editState.form.materials.splice(idx, 1);
  rerender();
}

function selectMaterial(idx, rawId) {
  if (!editState.form) return;
  const id = rawId ? Number(rawId) : null;
  const opt = editState.materialById.get(id);
  if (!opt) return;
  editState.form.materials[idx].materialId = opt.id;
  editState.form.materials[idx].name = opt.name;
  editState.form.materials[idx].units = opt.units;
  rerender();
}

function updateMaterialQty(idx, value) {
  if (!editState.form) return;
  editState.form.materials[idx].quantity = value;
}

async function submit() {
  if (editState.selectedSiteId == null || !editState.form) return;

  const payload = {
    name: editState.form.name,
    location: editState.form.location,
    buildingType: editState.form.buildingType,
    constructionYear: editState.form.constructionYear ? Number(editState.form.constructionYear) : null,
    certification: editState.form.certification,
    surfaceM2: Number(editState.form.surfaceM2 || 0),
    employees: Number(editState.form.employees || 0),
    occupancyRate: Number(editState.form.occupancyRate || 0),
    electricityKwh: Number(editState.form.electricityKwh || 0),
    gasM3: Number(editState.form.gasM3 || 0),
    parkingSpaces: Number(editState.form.parkingSpaces || 0),
    carpoolingRate: Number(editState.form.carpoolingRate || 0),
    materials: (editState.form.materials || [])
      .filter((m) => m.name && m.quantity !== "" && !Number.isNaN(Number(m.quantity)))
      .map((m) => ({ name: m.name, quantity: Number(m.quantity), unit: m.units || "m2" })),
  };

  try {
    await sitesService.update(editState.selectedSiteId, payload);
    alert("✅ Site modifié. Une entrée d'historique a été créée.");
    navigate("/history");
  } catch (e) {
    alert("❌ Erreur: " + (e?.message || "Update failed"));
  }
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

