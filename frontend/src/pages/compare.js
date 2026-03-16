import { AppShell } from "../components/appShell.js";

export function ComparePage() {
  const topbarRight = `
    <div style="margin-left:auto;display:flex;gap:8px;">
      <button class="btn btn-outline" type="button" onclick="return false;">Ajouter un site</button>
      <button class="btn btn-green" type="button" onclick="return false;">Lancer la comparaison</button>
    </div>
  `;

  const contentHtml = `
    <div class="comp-header">
      ${siteCard("Site A", "Sélectionnez un site", ["CO₂ total", "CO₂/m²", "CO₂/ETP"])}
      ${siteCard("Site B", "Sélectionnez un site", ["CO₂ total", "CO₂/m²", "CO₂/ETP"])}
      ${siteCard("Site C", "Sélectionnez un site", ["CO₂ total", "CO₂/m²", "CO₂/ETP"])}
    </div>

    <div class="card">
      <div class="chart-header">
        <div>
          <div class="chart-title">Analyse comparative</div>
          <div class="chart-subtitle">Données alimentées par le backend</div>
        </div>
      </div>
      <div class="chart-area">
        <div class="placeholder-text">Aucune donnée affichée (pas de données factices).</div>
      </div>
    </div>
  `;

  return AppShell({
    activePath: "/compare",
    title: "Comparaison multi-sites",
    breadcrumb: `Analyse · <span>Comparaison</span>`,
    topbarRight,
    contentHtml,
  });
}

function siteCard(title, subtitle, kpis) {
  return `
    <div class="comp-site-card">
      <div class="comp-site-name">${title}</div>
      <div class="comp-site-sub">${subtitle}</div>
      ${kpis.map((k) => compKpi(k)).join("")}
    </div>
  `;
}

function compKpi(label) {
  return `
    <div class="comp-kpi">
      <div class="comp-kpi-label">${label}</div>
      <div class="comp-kpi-val"><span class="na">—</span></div>
    </div>
  `;
}

