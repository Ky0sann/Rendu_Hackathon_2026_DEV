import { AppShell } from "../components/appShell.js";
import { materialsService, sitesService } from "../api.js";
import { navigate } from "../router.js";

// État global du formulaire
let formState = {
  step: 1,
  data: {
    // Infos générales
    siteName: "",
    location: "",
    buildingType: "",
    constructionYear: "",
    certification: "",
    
    // Surface & Occupation
    surfaceM2: "",
    employees: "",
    occupancyRate: "",
    
    // Énergie & Parking
    electricityKwh: "",
    gasM3: "",
    parkingSpaces: "",
    carpoolingRate: "",
    
    // Matériaux
    materials: []
  },
  errors: {}
};

let materialsCatalog = [];
let materialsCatalogStatus = "idle"; // idle | loading | loaded | error

const STEPS = [
  { id: 1, label: "Infos générales", icon: "🏢" },
  { id: 2, label: "Surface & Occupation", icon: "📐" },
  { id: 3, label: "Énergie & Parking", icon: "⚡" },
  { id: 4, label: "Matériaux", icon: "🏗️" },
  { id: 5, label: "Récapitulatif", icon: "✓" }
];

function isPositiveNumber(value) {
  return value !== "" && !Number.isNaN(Number(value)) && Number(value) > 0;
}

function isStepComplete(stepId) {
  const { data } = formState;

  if (stepId === 1) {
    return Boolean(data.siteName.trim() && data.location.trim());
  }

  if (stepId === 2) {
    return isPositiveNumber(data.surfaceM2) && isPositiveNumber(data.employees);
  }

  if (stepId === 3) {
    return isPositiveNumber(data.electricityKwh) && isPositiveNumber(data.gasM3);
  }

  if (stepId === 4) {
    return data.materials.every((material) => isPositiveNumber(material.quantity));
  }

  if (stepId === 5) {
    return [1, 2, 3, 4].every((id) => isStepComplete(id));
  }

  return false;
}

function validate() {
  const errors = {};
  const { data } = formState;

  if (formState.step >= 1) {
    if (!data.siteName) errors.siteName = "Nom du site requis";
    if (!data.location) errors.location = "Localisation requise";
  }

  if (formState.step >= 2) {
    if (!data.surfaceM2 || data.surfaceM2 <= 0) errors.surfaceM2 = "Surface requise et > 0";
    if (!data.employees || data.employees <= 0) errors.employees = "Nombre d'employés requis et > 0";
  }

  if (formState.step >= 3) {
    if (!data.electricityKwh) errors.electricityKwh = "Consommation électricité requise";
    if (!data.gasM3) errors.gasM3 = "Consommation gaz requise";
  }

  formState.errors = errors;
  return Object.keys(errors).length === 0;
}

function nextStep() {
  if (validate() && formState.step < STEPS.length) {
    formState.step++;
    renderForm();
  }
}

function prevStep() {
  if (formState.step > 1) {
    formState.step--;
    renderForm();
  }
}

function goToStep(stepNum) {
  formState.step = stepNum;
  renderForm();
}

function updateField(fieldName, value) {
  formState.data[fieldName] = value;
  formState.errors[fieldName] = null;
  renderForm();
}

function updateMaterial(index, field, value) {
  if (formState.data.materials[index]) {
    formState.data.materials[index][field] = value;
  }
  renderForm();
}

function addMaterialRow() {
  formState.data.materials.push({
    materialId: "",
    name: "",
    quantity: "",
    unit: "",
  });
  renderForm();
}

function removeMaterialRow(index) {
  formState.data.materials.splice(index, 1);
  renderForm();
}

function selectMaterial(index, materialId) {
  const mat = materialsCatalog.find((m) => String(m.id) === String(materialId));
  if (!mat) return;
  formState.data.materials[index].materialId = mat.id;
  formState.data.materials[index].name = mat.name;
  formState.data.materials[index].unit = mat.units;
  renderForm();
}

async function ensureMaterialsCatalogLoaded() {
  if (materialsCatalogStatus === "loaded" || materialsCatalogStatus === "loading") return;
  materialsCatalogStatus = "loading";
  renderForm();
  try {
    materialsCatalog = await materialsService.list();
    materialsCatalog.sort((a, b) => String(a.name).localeCompare(String(b.name), "fr"));
    materialsCatalogStatus = "loaded";
  } catch (e) {
    materialsCatalogStatus = "error";
  }
  renderForm();
}

async function submitForm() {
  if (!validate()) {
    alert("Veuillez corriger les erreurs avant de soumettre");
    return;
  }

  const btn = document.getElementById("submit-btn");
  btn.disabled = true;
  btn.textContent = "Enregistrement...";

  try {
    const payload = {
      name: formState.data.siteName,
      location: formState.data.location,
      buildingType: formState.data.buildingType,
      constructionYear: parseInt(formState.data.constructionYear) || null,
      certification: formState.data.certification,
      surfaceM2: parseFloat(formState.data.surfaceM2),
      employees: parseInt(formState.data.employees),
      occupancyRate: parseFloat(formState.data.occupancyRate) || 0,
      electricityKwh: parseFloat(formState.data.electricityKwh),
      gasM3: parseFloat(formState.data.gasM3),
      parkingSpaces: parseInt(formState.data.parkingSpaces) || 0,
      carpoolingRate: parseFloat(formState.data.carpoolingRate) || 0,
      materials: formState.data.materials
    };

    await sitesService.create(payload);
    alert("✅ Site créé avec succès!");
    navigate("/dashboard");
  } catch (error) {
    alert("❌ Erreur: " + error.message);
    btn.disabled = false;
    btn.textContent = "Créer le site";
  }
}

function renderStepper() {
  return STEPS.map((step, i) => {
    const isActive = step.id === formState.step;
    const isDone = isStepComplete(step.id);
    const isLineDone = isStepComplete(step.id);
    const doneClass = isDone ? "done" : "";
    const activeClass = isActive ? "active" : "";
    const stepCircleContent = isDone ? "✓" : step.id;

    return `
      <div class="step-item ${activeClass}" style="cursor:pointer;" onclick="window.goToStep(${step.id})">
        <div class="step-circle ${doneClass}">${stepCircleContent}</div>
        <div class="step-label ${activeClass}">${step.label}</div>
      </div>
      ${i < STEPS.length - 1 ? `<div class="step-line ${isLineDone ? "done" : ""}"></div>` : ""}
    `;
  }).join("");
}

function renderFieldError(fieldName) {
  const error = formState.errors[fieldName];
  return error ? `<div class="field-error" style="color:#dc2626;font-size:12px;margin-top:4px;">${error}</div>` : "";
}

function renderStep1() {
  const { data } = formState;
  return `
    <div class="form-section-card">
      <div class="form-section-header">
        <div class="form-section-icon">🏢</div>
        <div><div class="form-section-title">Informations générales</div></div>
      </div>
      <div class="form-section-body">
        <div class="form-row form-row-2">
          <div class="field-group">
            <div class="field-label">Nom du site <span style="color:var(--red)">*</span></div>
            <input class="field-input ${formState.errors.siteName ? "error" : ""}" 
              placeholder="Ex: Rennes — Siège social" 
              type="text" 
              value="${data.siteName}"
              onchange="window.updateField('siteName', this.value)" />
            ${renderFieldError("siteName")}
          </div>
          <div class="field-group">
            <div class="field-label">Localisation <span style="color:var(--red)">*</span></div>
            <input class="field-input ${formState.errors.location ? "error" : ""}" 
              placeholder="Ville, département..." 
              type="text" 
              value="${data.location}"
              onchange="window.updateField('location', this.value)" />
            ${renderFieldError("location")}
          </div>
        </div>
        <div class="form-row form-row-3">
          <div class="field-group">
            <div class="field-label">Type de bâtiment</div>
            <select class="field-select" onchange="window.updateField('buildingType', this.value)">
              <option value="">Sélectionner…</option>
              <option ${data.buildingType === "Bureau" ? "selected" : ""}>Bureau — Tertiaire</option>
              <option ${data.buildingType === "Entrepot" ? "selected" : ""}>Entrepôt / Logistique</option>
              <option ${data.buildingType === "Industriel" ? "selected" : ""}>Site industriel</option>
              <option ${data.buildingType === "DataCenter" ? "selected" : ""}>Data center</option>
            </select>
          </div>
          <div class="field-group">
            <div class="field-label">Année de construction</div>
            <input class="field-input" 
              placeholder="AAAA" 
              type="number" 
              value="${data.constructionYear}"
              onchange="window.updateField('constructionYear', this.value)" />
          </div>
          <div class="field-group">
            <div class="field-label">Certification</div>
            <select class="field-select" onchange="window.updateField('certification', this.value)">
              <option value="">Sélectionner…</option>
              <option ${data.certification === "HQE" ? "selected" : ""}>HQE Exploitation</option>
              <option ${data.certification === "BREEAM" ? "selected" : ""}>BREEAM</option>
              <option ${data.certification === "LEED" ? "selected" : ""}>LEED</option>
              <option ${data.certification === "Aucune" ? "selected" : ""}>Aucune</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderStep2() {
  const { data } = formState;
  return `
    <div class="form-section-card">
      <div class="form-section-header">
        <div class="form-section-icon">📐</div>
        <div><div class="form-section-title">Surface & Occupation</div></div>
      </div>
      <div class="form-section-body">
        <div class="form-row form-row-3">
          <div class="field-group">
            <div class="field-label">Surface totale (SDP) <span style="color:var(--red)">*</span></div>
            <div class="field-input-group">
              <input type="number" 
                placeholder="0" 
                value="${data.surfaceM2}"
                onchange="window.updateField('surfaceM2', this.value)" />
              <div class="field-unit">m²</div>
            </div>
            ${renderFieldError("surfaceM2")}
          </div>
          <div class="field-group">
            <div class="field-label">Nombre d'employés <span style="color:var(--red)">*</span></div>
            <div class="field-input-group">
              <input type="number" 
                placeholder="0" 
                value="${data.employees}"
                onchange="window.updateField('employees', this.value)" />
              <div class="field-unit">ETP</div>
            </div>
            ${renderFieldError("employees")}
          </div>
          <div class="field-group">
            <div class="field-label">Taux d'occupation</div>
            <div class="field-input-group">
              <input type="number" 
                placeholder="0" 
                min="0" 
                max="100" 
                value="${data.occupancyRate}"
                onchange="window.updateField('occupancyRate', this.value)" />
              <div class="field-unit">%</div>
            </div>
          </div>
        </div>
        <div class="field-hint">Les valeurs seront validées et calculées via le backend.</div>
      </div>
    </div>
  `;
}

function renderStep3() {
  const { data } = formState;
  return `
    <div class="form-section-card">
      <div class="form-section-header">
        <div class="form-section-icon">⚡</div>
        <div><div class="form-section-title">Énergie & Parking</div></div>
      </div>
      <div class="form-section-body">
        <div class="form-row form-row-2">
          <div class="field-group">
            <div class="field-label">Consommation électricité annuelle <span style="color:var(--red)">*</span></div>
            <div class="field-input-group">
              <input type="number" 
                placeholder="0" 
                value="${data.electricityKwh}"
                onchange="window.updateField('electricityKwh', this.value)" />
              <div class="field-unit">kWh</div>
            </div>
            ${renderFieldError("electricityKwh")}
          </div>
          <div class="field-group">
            <div class="field-label">Consommation gaz annuelle <span style="color:var(--red)">*</span></div>
            <div class="field-input-group">
              <input type="number" 
                placeholder="0" 
                value="${data.gasM3}"
                onchange="window.updateField('gasM3', this.value)" />
              <div class="field-unit">m³</div>
            </div>
            ${renderFieldError("gasM3")}
          </div>
        </div>
        <div class="form-row form-row-2">
          <div class="field-group">
            <div class="field-label">Nombre de places de parking</div>
            <div class="field-input-group">
              <input type="number" 
                placeholder="0" 
                value="${data.parkingSpaces}"
                onchange="window.updateField('parkingSpaces', this.value)" />
              <div class="field-unit">places</div>
            </div>
          </div>
          <div class="field-group">
            <div class="field-label">Taux de covoiturage</div>
            <div class="field-input-group">
              <input type="number" 
                placeholder="0" 
                min="0" 
                max="100" 
                value="${data.carpoolingRate}"
                onchange="window.updateField('carpoolingRate', this.value)" />
              <div class="field-unit">%</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderStep4() {
  const { data } = formState;
  const statusLine = (() => {
    if (materialsCatalogStatus === "loading") return `<div class="field-hint">Chargement des matériaux…</div>`;
    if (materialsCatalogStatus === "error") return `<div class="field-hint" style="color:#dc2626;">Impossible de charger les matériaux (API).</div>`;
    return "";
  })();

  const displayUnit = (unit) => {
    if (!unit) return "";
    if (unit === "m2") return "m²";
    if (unit === "unit") return "unité";
    return unit;
  };

  return `
    <div class="form-section-card">
      <div class="form-section-header">
        <div class="form-section-icon">🏗️</div>
        <div><div class="form-section-title">Matériaux de construction</div></div>
      </div>
      <div class="form-section-body">
        ${statusLine}

        ${data.materials.length === 0 ? `<div class="placeholder-text" style="margin-bottom:12px;">Aucun matériau ajouté.</div>` : ""}

        ${data.materials.map((mat, idx) => `
          <div class="form-row form-row-3" style="margin-bottom:12px;grid-template-columns: 1.2fr 1fr 0.7fr;">
            <div class="field-group">
              <div class="field-label">Matériau</div>
              <select class="field-select" onchange="window.selectMaterial(${idx}, this.value)">
                <option value="">Sélectionner…</option>
                ${materialsCatalog.map((m) => `
                  <option value="${m.id}" ${String(mat.materialId) === String(m.id) ? "selected" : ""}>
                    ${m.name}
                  </option>
                `).join("")}
              </select>
              <div class="field-hint">Liste issue de la base matériaux.</div>
            </div>
            <div class="field-group">
              <div class="field-label">Quantité</div>
              <input type="number"
                class="field-input"
                placeholder="0"
                value="${mat.quantity}"
                onchange="window.updateMaterial(${idx}, 'quantity', this.value)" />
            </div>
            <div class="field-group">
              <div class="field-label">Unité</div>
              <input class="field-input" value="${displayUnit(mat.unit)}" placeholder="—" disabled />
            </div>
          </div>
          <div style="display:flex;justify-content:flex-end;margin-top:-6px;margin-bottom:12px;">
            <button class="btn btn-outline btn-sm" type="button" onclick="window.removeMaterialRow(${idx})">Supprimer</button>
          </div>
        `).join("")}

        <div style="display:flex;gap:10px;align-items:center;margin-top:8px;">
          <button class="btn btn-green" type="button" onclick="window.addMaterialRow()">+ Ajouter un matériau</button>
        </div>
      </div>
    </div>
  `;
}

function renderStep5() {
  const { data } = formState;

  return `
    <div style="display:flex;flex-direction:column;gap:16px;">
      <div class="card" style="background:linear-gradient(135deg, #10b981 0%, #059669 100%);color:white;padding:24px;">
        <div style="font-size:14px;margin-bottom:8px;opacity:0.9;">Empreinte carbone</div>
        <div style="font-size:42px;font-weight:700;">—</div>
        <div style="font-size:14px;">tCO₂e</div>
        <div style="font-size:12px;margin-top:8px;opacity:0.9;">Calculée par le backend après soumission (pas de calcul factice côté front).</div>
      </div>

      <div class="form-section-card">
        <div class="form-section-header">
          <div class="form-section-icon">📋</div>
          <div><div class="form-section-title">Récapitulatif des données</div></div>
        </div>
        <div class="form-section-body">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
            ${[
              { label: "Site", value: data.siteName },
              { label: "Localisation", value: data.location },
              { label: "Type", value: data.buildingType || "—" },
              { label: "Surface", value: data.surfaceM2 ? data.surfaceM2 + " m²" : "—" },
              { label: "Employés", value: data.employees ? data.employees + " ETP" : "—" },
              { label: "Électricité", value: data.electricityKwh ? data.electricityKwh + " kWh" : "—" },
              { label: "Gaz", value: data.gasM3 ? data.gasM3 + " m³" : "—" },
              { label: "Parking", value: data.parkingSpaces ? data.parkingSpaces + " places" : "—" }
            ].map(item => `
              <div>
                <div style="font-size:12px;color:#666;margin-bottom:4px;">${item.label}</div>
                <div style="font-size:14px;font-weight:500;">${item.value}</div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>

      <div class="form-section-card">
        <div class="form-section-header">
          <div class="form-section-icon">✅</div>
          <div><div class="form-section-title">Prêt à créer le site?</div></div>
        </div>
        <div class="form-section-body">
          <p style="color:#666;margin-bottom:16px;">
            Toutes les informations sont validées et seront envoyées au backend pour calcul approfondi et stockage.
          </p>
          <button id="submit-btn" class="btn btn-green" onclick="window.submitForm()" style="width:100%;cursor:pointer;border:none;">
            ✓ Créer le site
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderFormContent() {
  const stepRenderers = {
    1: renderStep1,
    2: renderStep2,
    3: renderStep3,
    4: renderStep4,
    5: renderStep5
  };

  return stepRenderers[formState.step]();
}

function renderForm() {
  const currentStep = formState.step;
  const totalSteps = STEPS.length;

  const topbarRight = `
    <div style="margin-left:auto;display:flex;gap:8px;">
      <button class="btn btn-outline" style="cursor:pointer;border:none;" type="button" onclick="window.navigate('/dashboard')">Annuler</button>
      ${currentStep > 1 ? `<button class="btn btn-outline" style="cursor:pointer;border:none;" onclick="window.prevStep()">← Précédent</button>` : ""}
      ${currentStep < totalSteps ? `<button class="btn btn-green" style="cursor:pointer;border:none;" onclick="window.nextStep()">Suivant →</button>` : ""}
    </div>
  `;

  const contentHtml = `
    <div class="stepper" style="margin-bottom:24px;">
      ${renderStepper()}
    </div>
    <div style="min-height:400px;">
      ${renderFormContent()}
    </div>
    <div style="display:flex;justify-content:space-between;margin-top:24px;">
      <div style="color:#999;font-size:13px;">Étape ${currentStep} sur ${totalSteps}</div>
      <div style="display:flex;gap:8px;">
        ${currentStep > 1 ? `<button class="btn btn-outline" style="cursor:pointer;border:none;" onclick="window.prevStep()">← Précédent</button>` : ""}
        ${currentStep < totalSteps ? `<button class="btn btn-green" style="cursor:pointer;border:none;" onclick="window.nextStep()">Suivant →</button>` : ""}
      </div>
    </div>
  `;

  const appShellHtml = AppShell({
    activePath: "/sites/nouveau",
    title: "Ajouter / Modifier un site",
    breadcrumb: `Mes sites › <span>${STEPS[currentStep - 1].label}</span>`,
    topbarRight,
    contentHtml,
  });

  const root = document.getElementById("app");
  root.innerHTML = appShellHtml;

  // Attacher les fonctions globales
  window.updateField = updateField;
  window.updateMaterial = updateMaterial;
  window.addMaterialRow = addMaterialRow;
  window.removeMaterialRow = removeMaterialRow;
  window.selectMaterial = selectMaterial;
  window.nextStep = nextStep;
  window.prevStep = prevStep;
  window.goToStep = goToStep;
  window.submitForm = submitForm;
  window.navigate = navigate;
}

export function SiteFormPage() {
  ensureMaterialsCatalogLoaded();
  setTimeout(() => renderForm(), 0);
  return `<div id="form-placeholder"></div>`;
}

