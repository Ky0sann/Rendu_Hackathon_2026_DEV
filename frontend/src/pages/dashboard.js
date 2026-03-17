import { AppShell } from "../components/appShell.js";
import { materialsService, sitesService } from "../api.js";

const ELECTRICITY_FACTOR = 0.00005;
const GAS_FACTOR = 0.002;

const dashboardState = {
  loading: true,
  error: "",
  allSites: [],
  materials: [],
  materialCostById: new Map(),
  searchTerm: "",
  selectedSiteId: null,
};

export function DashboardPage() {
  setTimeout(() => loadDashboard(), 0);
  return renderShell();
}

async function loadDashboard() {
  dashboardState.loading = true;
  dashboardState.error = "";
  rerenderDashboard();

  try {
    const [sites, materials] = await Promise.all([sitesService.list(), materialsService.list()]);
    dashboardState.allSites = sites || [];
    dashboardState.materials = materials || [];
    dashboardState.materialCostById = new Map(
      (dashboardState.materials || [])
        .map((m) => [Number(m.id), Number(m.carbonCostKgco2eM2 ?? 0)])
        .filter(([id]) => Number.isFinite(id))
    );
    dashboardState.loading = false;
    dashboardState.error = "";
    rerenderDashboard();
  } catch (error) {
    dashboardState.loading = false;
    dashboardState.error = error?.message || "Impossible de charger le dashboard";
    dashboardState.allSites = [];
    dashboardState.materials = [];
    dashboardState.materialCostById = new Map();
    rerenderDashboard();
  }
}

function rerenderDashboard(options = {}) {
  const { preserveSearchFocus = false, caretPosition = null } = options;
  const root = document.getElementById("app");
  if (!root) return;
  root.innerHTML = renderShell();

  if (preserveSearchFocus) {
    const input = document.getElementById("dashboard-site-search");
    if (input) {
      input.focus();
      const pos = caretPosition == null ? input.value.length : Math.min(caretPosition, input.value.length);
      input.setSelectionRange(pos, pos);
    }
  }
}

function renderShell() {
  const preparedAll = (dashboardState.allSites || []).map((s) => enrichSiteMetrics(s, dashboardState.materialCostById));
  const prepared = getFilteredSites(preparedAll);
  const stats = computeGlobalStats(prepared);
  const suggestions = getSiteSuggestions(dashboardState.allSites, dashboardState.searchTerm);
  const searchDisplay = getSearchDisplayValue(dashboardState.allSites, dashboardState.searchTerm, dashboardState.selectedSiteId);

  window.dashboardSearchInput = handleSearchInput;
  window.dashboardShowAllSites = showAllSites;

  const topbarRight = `
    <div style="flex:1;display:flex;justify-content:center;">
      <div class="topbar-search" style="width:min(430px, 100%);display:flex;gap:8px;align-items:center;">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8fa89a" stroke-width="2" aria-hidden="true">
        <circle cx="11" cy="11" r="8"></circle>
        <path d="M21 21l-4.35-4.35"></path>
      </svg>
      <input
        id="dashboard-site-search"
        list="dashboard-site-suggestions"
        placeholder="Rechercher un site..."
        value="${escapeHtml(searchDisplay)}"
        oninput="window.dashboardSearchInput(this.value, this.selectionStart)"
        ${dashboardState.loading ? "disabled" : ""}
      />
      <datalist id="dashboard-site-suggestions">
        <option value="Tous les sites"></option>
        ${suggestions.map((name) => `<option value="${escapeHtml(name)}"></option>`).join("")}
      </datalist>
      <button class="btn btn-outline btn-sm" type="button" onclick="window.dashboardShowAllSites()">Tous</button>
      </div>
    </div>
    <div class="topbar-actions" style="margin-left:12px;">
      <div class="avatar" style="width:36px;height:36px;font-size:13px;cursor:pointer;" aria-label="Profil">${localStorage.getItem("userEmail")?.[0]?.toUpperCase() || "U"}</div>
    </div>
  `;

  const contentHtml = `
    ${dashboardState.error ? `<div class="card" style="padding:14px 16px;border-left:4px solid var(--red);margin-bottom:16px;color:var(--red);font-weight:600;">Erreur backend: ${escapeHtml(dashboardState.error)}</div>` : ""}

    <div class="kpi-row">
      ${kpiCard("🌍 CO2 total", formatTons(stats.totalCo2), "tCO2e", `${prepared.length} site(s) analysé(s)`)}
      ${kpiCard("🏗️ CO2 construction", formatTons(stats.totalConstruction), "tCO2e", ratioHint(stats.totalConstruction, stats.totalCo2))}
      ${kpiCard("⚡ CO2 exploitation", formatTons(stats.totalOperation), "tCO2e", ratioHint(stats.totalOperation, stats.totalCo2))}
      ${kpiCard("📐 CO2 / m²", formatNumber(stats.co2PerM2, 2), "tCO2e/m²", stats.totalSurface > 0 ? `${formatNumber(stats.totalSurface, 0)} m²` : "Surface indisponible")}
      ${kpiCard("👤 CO2 / employé", formatNumber(stats.co2PerEmployee, 2), "tCO2e/ETP", stats.totalEmployees > 0 ? `${formatNumber(stats.totalEmployees, 0)} ETP` : "Effectif indisponible")}
    </div>

    <div class="chart-grid">
      ${renderTrendCard(prepared, dashboardState.loading)}
      ${renderSplitCard(stats)}
      ${renderCategoriesCard(prepared, dashboardState.materials)}
    </div>

    <div class="bottom-row">
      ${renderSitesTable(prepared, dashboardState.loading, preparedAll.length)}
      ${renderRecommendations(prepared, stats, dashboardState.loading)}
    </div>
  `;

  return AppShell({
    activePath: "/dashboard",
    title: "Tableau de bord",
    breadcrumb: `Vue d'ensemble · <span>Données backend</span>`,
    topbarRight,
    contentHtml,
  });
}

function handleSearchInput(value, caretPosition) {
  const input = String(value || "").trim();
  const allSitesLabel = "tous les sites";

  if (!input || input.toLowerCase() === allSitesLabel) {
    dashboardState.searchTerm = "";
    dashboardState.selectedSiteId = null;
    rerenderDashboard({ preserveSearchFocus: true, caretPosition });
    return;
  }

  dashboardState.searchTerm = input;
  const exactSite = (dashboardState.allSites || []).find(
    (site) => String(site.name || "").toLowerCase() === input.toLowerCase()
  );
  dashboardState.selectedSiteId = exactSite ? exactSite.id : null;
  rerenderDashboard({ preserveSearchFocus: true, caretPosition });
}

function showAllSites() {
  dashboardState.searchTerm = "";
  dashboardState.selectedSiteId = null;
  rerenderDashboard();
}

function getSiteSuggestions(sites, searchTerm) {
  const query = String(searchTerm || "").trim().toLowerCase();
  const names = (sites || [])
    .map((site) => String(site.name || "").trim())
    .filter(Boolean);

  const uniqueNames = [...new Set(names)];

  return uniqueNames
    .filter((name) => (query ? name.toLowerCase().includes(query) : true))
    .slice(0, 25);
}

function getSearchDisplayValue(sites, searchTerm, selectedSiteId) {
  if (selectedSiteId == null) return searchTerm || "";
  const selected = (sites || []).find((site) => site.id === selectedSiteId);
  return selected?.name || searchTerm || "";
}

function getFilteredSites(preparedAll) {
  if (dashboardState.selectedSiteId != null) {
    return preparedAll.filter((site) => site.id === dashboardState.selectedSiteId);
  }

  const query = String(dashboardState.searchTerm || "").trim().toLowerCase();
  if (!query) return preparedAll;

  return preparedAll.filter((site) => {
    const name = String(site.name || "").toLowerCase();
    const location = String(site.location || "").toLowerCase();
    return name.includes(query) || location.includes(query);
  });
}

function enrichSiteMetrics(site, materialCostById) {
  const surface = Number(site.surface || 0);
  const employees = Number(site.employeeCount || 0);
  const electricity = Number(site.electricityKwh ?? site.energyConsumption ?? 0);
  const gas = Number(site.gasM3 || 0);
  const materialsKgCo2 = (site.materials || []).reduce((acc, m) => {
    const id = Number(m.materialId);
    const qty = Number(m.quantity || 0);
    const factor = Number(materialCostById?.get(id) ?? 0);
    if (!Number.isFinite(id) || !Number.isFinite(qty) || !Number.isFinite(factor)) return acc;
    return acc + qty * factor;
  }, 0);
  const construction = Math.max(materialsKgCo2 / 1000, 0);
  const operation = Math.max(electricity * ELECTRICITY_FACTOR + gas * GAS_FACTOR, 0);
  const totalCo2 = construction + operation;
  const co2PerM2 = surface > 0 ? totalCo2 / surface : 0;

  return {
    ...site,
    surface,
    employees,
    construction,
    operation,
    totalCo2,
    co2PerM2,
  };
}

function computeGlobalStats(sites) {
  const totalCo2 = sumBy(sites, (s) => s.totalCo2);
  const totalConstruction = sumBy(sites, (s) => s.construction);
  const totalOperation = sumBy(sites, (s) => s.operation);
  const totalSurface = sumBy(sites, (s) => s.surface);
  const totalEmployees = sumBy(sites, (s) => s.employees);
  const co2PerM2 = totalSurface > 0 ? totalCo2 / totalSurface : 0;
  const co2PerEmployee = totalEmployees > 0 ? totalCo2 / totalEmployees : 0;

  return {
    totalCo2,
    totalConstruction,
    totalOperation,
    totalSurface,
    totalEmployees,
    co2PerM2,
    co2PerEmployee,
  };
}

function renderTrendCard(sites, loading) {
  if (loading) {
    return `
      <div class="card">
        <div class="chart-header">
          <div>
            <div class="chart-title">Évolution des émissions</div>
            <div class="chart-subtitle">Top sites les plus émetteurs</div>
          </div>
        </div>
        <div class="chart-area"><div class="placeholder-text">Chargement...</div></div>
      </div>
    `;
  }

  const ranked = [...sites]
    .sort((a, b) => b.totalCo2 - a.totalCo2)
    .slice(0, 7);

  const max = Math.max(...ranked.map((s) => s.totalCo2), 1);

  const rows = ranked.length
    ? ranked
        .map((site) => {
          const width = Math.max((site.totalCo2 / max) * 100, 2);
          return `
            <div class="chart-row">
              <div class="chart-row-label">${escapeHtml(site.name || "Site sans nom")}</div>
              <div class="bar-track"><div class="bar-fill" style="width:${width}%;"></div></div>
              <div class="chart-row-value">${formatTons(site.totalCo2)} t</div>
            </div>
          `;
        })
        .join("")
    : `<div class="placeholder-text">Aucun site disponible.</div>`;

  return `
    <div class="card">
      <div class="chart-header">
        <div>
          <div class="chart-title">Évolution des émissions</div>
          <div class="chart-subtitle">Top sites les plus émetteurs</div>
        </div>
      </div>
      <div class="chart-area">
        ${rows}
      </div>
    </div>
  `;
}

function renderSplitCard(stats) {
  const total = Math.max(stats.totalCo2, 1);
  const constructionPct = (stats.totalConstruction / total) * 100;
  const operationPct = (stats.totalOperation / total) * 100;

  return `
    <div class="card">
      <div class="chart-header">
        <div>
          <div class="chart-title">Répartition</div>
          <div class="chart-subtitle">Construction / Exploitation</div>
        </div>
      </div>
      <div class="chart-area">
        <div class="split-pill">
          <div class="split-construction" style="width:${constructionPct}%;"></div>
          <div class="split-operation" style="width:${operationPct}%;"></div>
        </div>
        <div class="chart-legend">
          <div class="legend-item"><span class="legend-dot" style="background:#d69e2e;"></span>Construction: ${formatTons(stats.totalConstruction)} t (${formatNumber(constructionPct, 1)}%)</div>
          <div class="legend-item"><span class="legend-dot" style="background:#2d6a4f;"></span>Exploitation: ${formatTons(stats.totalOperation)} t (${formatNumber(operationPct, 1)}%)</div>
        </div>
      </div>
    </div>
  `;
}

function renderCategoriesCard(sites, materialsCatalog) {
  const materialById = new Map((materialsCatalog || []).map((m) => [Number(m.id), m]));
  const impactByMaterialId = new Map(); // id -> tons CO2e (construction)

  sites.forEach((site) => {
    (site.materials || []).forEach((m) => {
      const id = Number(m.materialId);
      const qty = Number(m.quantity || 0);
      const mat = materialById.get(id);
      const factorKgPerM2 = Number(mat?.carbonCostKgco2eM2 ?? 0); // kgCO2e / m2
      if (!Number.isFinite(id) || !Number.isFinite(qty) || !Number.isFinite(factorKgPerM2)) return;

      const tons = (qty * factorKgPerM2) / 1000;
      impactByMaterialId.set(id, (impactByMaterialId.get(id) || 0) + tons);
    });
  });

  const categories = [...impactByMaterialId.entries()]
    .map(([id, tons]) => {
      const mat = materialById.get(Number(id));
      const name = mat?.name ? String(mat.name) : `Matériau #${id}`;
      return { id, tons, name };
    })
    .sort((a, b) => b.tons - a.tons)
    .slice(0, 5);

  const max = Math.max(...categories.map((c) => c.tons), 1);

  const content = categories.length
    ? categories
        .map((cat) => {
          const width = Math.max((cat.tons / max) * 100, 3);
          return `
            <div class="chart-row">
              <div class="chart-row-label">${escapeHtml(cat.name)}</div>
              <div class="bar-track"><div class="bar-fill bar-fill-alt" style="width:${width}%;"></div></div>
              <div class="chart-row-value">${formatNumber(cat.tons, 2)} t</div>
            </div>
          `;
        })
        .join("")
    : `<div class="placeholder-text">Aucune donnée matériau.</div>`;

  return `
    <div class="card">
      <div class="chart-header">
        <div>
          <div class="chart-title">Par matériau</div>
          <div class="chart-subtitle">CO₂ construction (tCO₂e) — calculé depuis quantités × facteur</div>
        </div>
      </div>
      <div class="chart-area">
        ${content}
      </div>
    </div>
  `;
}

function renderSitesTable(sites, loading, totalSiteCount) {
  const avg = sites.length ? sumBy(sites, (s) => s.totalCo2) / sites.length : 0;

  const rows = loading
    ? `<tr><td colspan="6" class="placeholder-text" style="padding:16px;">Chargement des sites...</td></tr>`
    : sites.length
    ? [...sites]
        .sort((a, b) => b.totalCo2 - a.totalCo2)
        .slice(0, 20)
        .map((site) => {
          const variation = avg > 0 ? ((site.totalCo2 - avg) / avg) * 100 : 0;
          const status = site.totalCo2 > avg * 1.2 ? "Élevé" : site.totalCo2 > avg * 0.8 ? "Moyen" : "Bas";
          const badgeClass = status === "Élevé" ? "badge-red" : status === "Moyen" ? "badge-yellow" : "badge-green";
          return `
            <tr>
              <td class="td-main">${escapeHtml(site.name || "Site")}</td>
              <td class="td-mono">${escapeHtml(site.location || "N/A")}</td>
              <td class="td-mono">${formatTons(site.totalCo2)} t</td>
              <td class="td-mono">${formatNumber(site.co2PerM2, 3)}</td>
              <td class="td-mono">${variation >= 0 ? "+" : ""}${formatNumber(variation, 1)}%</td>
              <td><span class="badge ${badgeClass}">${status}</span></td>
            </tr>
          `;
        })
        .join("")
    : `<tr><td colspan="6" class="placeholder-text" style="padding:16px;">Aucun site trouvé en base.</td></tr>`;

  return `
    <div class="card">
      <div class="chart-header">
        <div><div class="chart-title">Sites</div><div class="chart-subtitle">Liste alimentée par le backend</div></div>
        <button class="btn btn-outline btn-sm" type="button" onclick="window.dashboardShowAllSites()">${sites.length}/${totalSiteCount} sites</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Site</th><th>Location</th><th>CO2 total</th><th>CO2/m²</th><th>Variation</th><th>Statut</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </div>
  `;
}

function renderRecommendations(sites, stats, loading) {
  if (loading) {
    return `
      <div class="card" style="display:flex;flex-direction:column;">
        <div class="chart-header" style="padding-bottom:12px;">
          <div><div class="chart-title">🎯 Recommandations</div><div class="chart-subtitle">Leviers proposés à partir des données</div></div>
        </div>
        <div style="padding:0 16px 16px;flex:1;"><div class="placeholder-text">Chargement...</div></div>
      </div>
    `;
  }

  const recs = [];
  if (stats.totalOperation > stats.totalConstruction) {
    recs.push("Prioriser l'efficacité énergétique: l'exploitation représente la majorité des émissions.");
  } else {
    recs.push("Optimiser les matériaux: la phase construction pèse le plus dans le total CO2.");
  }

  const worst = [...sites].sort((a, b) => b.totalCo2 - a.totalCo2)[0];
  if (worst) {
    recs.push(`Traiter en priorité le site ${worst.name || "N/A"} (${formatTons(worst.totalCo2)} tCO2e).`);
  }

  if (stats.co2PerM2 > 0.2) {
    recs.push("Le ratio CO2/m² est élevé: audit thermique recommandé sur les plus grandes surfaces.");
  }

  return `
    <div class="card" style="display:flex;flex-direction:column;">
      <div class="chart-header" style="padding-bottom:12px;">
        <div><div class="chart-title">🎯 Recommandations</div><div class="chart-subtitle">Leviers proposés à partir des données</div></div>
      </div>
      <div style="padding:0 16px 16px;flex:1;display:flex;flex-direction:column;gap:10px;">
        ${recs.map((r) => `<div class="recommendation-item">• ${escapeHtml(r)}</div>`).join("")}
      </div>
    </div>
  `;
}

function kpiCard(label, value, unit, hint) {
  return `
    <div class="card kpi-card card-hover">
      <div style="position:absolute;left:0;top:0;bottom:0;width:4px;background:var(--green-mid);border-radius:12px 0 0 12px;"></div>
      <div class="kpi-label">${label}</div>
      <div class="kpi-value">${value} <small>${unit}</small></div>
      <span class="kpi-delta down">${hint}</span>
    </div>
  `;
}

function ratioHint(part, total) {
  if (total <= 0) return "Données insuffisantes";
  return `${formatNumber((part / total) * 100, 1)}% du total`;
}

function sumBy(list, selector) {
  return list.reduce((acc, item) => acc + Number(selector(item) || 0), 0);
}

function formatNumber(value, precision = 2) {
  return Number(value || 0).toLocaleString("fr-FR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: precision,
  });
}

function formatTons(value) {
  return formatNumber(value, 2);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

