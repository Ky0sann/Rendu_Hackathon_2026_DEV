import { AppShell } from "../components/appShell.js";

export function SiteDetailPage() {
  const topbarRight = `
    <div style="margin-left:auto;display:flex;gap:8px;">
      <button class="btn btn-outline" type="button" onclick="return false;">Exporter</button>
      <button class="btn btn-green" type="button" onclick="return false;">Comparer</button>
    </div>
  `;

  const contentHtml = `
    <div class="detail-layout">
      <div class="detail-main">
        <div class="card" style="margin-bottom:16px;">
          <div class="chart-header">
            <div>
              <div class="chart-title">Synthèse</div>
              <div class="chart-subtitle">Données du site — alimentées par le backend</div>
            </div>
          </div>
          <div class="chart-area">
            <div class="placeholder-text">Aucune donnée affichée (pas de données factices).</div>
          </div>
        </div>

        <div class="card">
          <div class="chart-header">
            <div>
              <div class="chart-title">Détails des postes</div>
              <div class="chart-subtitle">Construction · Exploitation · Mobilité</div>
            </div>
          </div>
          <div class="chart-area">
            <div class="placeholder-text">Données non chargées.</div>
          </div>
        </div>
      </div>

      <div class="detail-panel">
        <div class="panel-card">
          <div class="panel-title">Métadonnées</div>
          ${metaRow("Nom", "—")}
          ${metaRow("Localisation", "—")}
          ${metaRow("Surface", "—")}
          ${metaRow("Employés", "—")}
          ${metaRow("Période", "—")}
        </div>

        <div class="panel-card">
          <div class="panel-title">Actions</div>
          <div class="placeholder-text">Raccourcis à brancher sur l'API.</div>
          <div style="display:flex;gap:10px;margin-top:12px;">
            <button class="btn btn-outline btn-sm" type="button" onclick="return false;">✏️ Éditer</button>
            <button class="btn btn-green btn-sm" type="button" onclick="return false;">📥 Télécharger</button>
          </div>
        </div>
      </div>
    </div>
  `;

  return AppShell({
    activePath: "/sites/detail",
    title: "Détail d'un site",
    breadcrumb: `Mes sites › <span>Détail</span>`,
    topbarRight,
    contentHtml,
  });
}

function metaRow(key, val) {
  return `
    <div class="meta-row">
      <div class="meta-key">${key}</div>
      <div class="meta-val"><span class="na">${val}</span></div>
    </div>
  `;
}

