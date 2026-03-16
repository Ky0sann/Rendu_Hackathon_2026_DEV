import { AppShell } from "../components/appShell.js";

export function SiteFormPage() {
  const topbarRight = `
    <div style="margin-left:auto;display:flex;gap:8px;">
      <button class="btn btn-outline" type="button" onclick="return false;">Annuler</button>
      <button class="btn btn-outline" type="button" onclick="return false;">💾 Enregistrer le brouillon</button>
      <button class="btn btn-green" type="button" onclick="return false;">⚡ Calculer l'empreinte carbone</button>
    </div>
  `;

  const contentHtml = `
    <div class="stepper" style="margin-bottom:24px;">
      <div class="step-item"><div class="step-circle done">✓</div><div class="step-label">Infos générales</div></div>
      <div class="step-line done"></div>
      <div class="step-item"><div class="step-circle done">✓</div><div class="step-label">Surface & Occupation</div></div>
      <div class="step-line done"></div>
      <div class="step-item"><div class="step-circle active">3</div><div class="step-label active">Énergie & Parking</div></div>
      <div class="step-line"></div>
      <div class="step-item"><div class="step-circle todo">4</div><div class="step-label">Matériaux</div></div>
      <div class="step-line"></div>
      <div class="step-item"><div class="step-circle todo">5</div><div class="step-label">Récapitulatif</div></div>
    </div>

    <div class="form-section-card">
      <div class="form-section-header">
        <div class="form-section-icon">🏢</div>
        <div><div class="form-section-title">Informations générales</div></div>
        <span class="badge badge-gray" style="margin-left:auto;">À compléter</span>
      </div>
      <div class="form-section-body">
        <div class="form-row form-row-2">
          <div class="field-group">
            <div class="field-label">Nom du site <span style="color:var(--red)">*</span></div>
            <input class="field-input" placeholder="Ex: Rennes — Siège social" type="text" />
          </div>
          <div class="field-group">
            <div class="field-label">Localisation <span style="color:var(--red)">*</span></div>
            <input class="field-input" placeholder="Ville, département..." type="text" />
          </div>
        </div>
        <div class="form-row form-row-3">
          <div class="field-group">
            <div class="field-label">Type de bâtiment</div>
            <select class="field-select">
              <option value="">Sélectionner…</option>
              <option>Bureau — Tertiaire</option>
              <option>Entrepôt / Logistique</option>
              <option>Site industriel</option>
              <option>Data center</option>
            </select>
          </div>
          <div class="field-group">
            <div class="field-label">Année de construction</div>
            <input class="field-input" placeholder="AAAA" inputmode="numeric" />
          </div>
          <div class="field-group">
            <div class="field-label">Certification</div>
            <select class="field-select">
              <option value="">Sélectionner…</option>
              <option>HQE Exploitation</option>
              <option>BREEAM</option>
              <option>LEED</option>
              <option>Aucune</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <div class="form-section-card">
      <div class="form-section-header">
        <div class="form-section-icon">📐</div>
        <div><div class="form-section-title">Surface & Occupation</div></div>
        <span class="badge badge-gray" style="margin-left:auto;">À compléter</span>
      </div>
      <div class="form-section-body">
        <div class="form-row form-row-3">
          <div class="field-group">
            <div class="field-label">Surface totale (SDP) <span style="color:var(--red)">*</span></div>
            <div class="field-input-group">
              <input type="number" placeholder="0" />
              <div class="field-unit">m²</div>
            </div>
          </div>
          <div class="field-group">
            <div class="field-label">Nombre d'employés <span style="color:var(--red)">*</span></div>
            <div class="field-input-group">
              <input type="number" placeholder="0" />
              <div class="field-unit">ETP</div>
            </div>
          </div>
          <div class="field-group">
            <div class="field-label">Taux d'occupation</div>
            <div class="field-input-group">
              <input type="number" placeholder="0" />
              <div class="field-unit">%</div>
            </div>
          </div>
        </div>
        <div class="field-hint">Les valeurs seront validées et calculées via le backend (aucune donnée factice).</div>
      </div>
    </div>
  `;

  return AppShell({
    activePath: "/sites/nouveau",
    title: "Ajouter / Modifier un site",
    breadcrumb: `Mes sites › <span>Nouveau site</span>`,
    topbarRight,
    contentHtml,
  });
}

