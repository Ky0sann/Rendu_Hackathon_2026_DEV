import { AppShell } from "../components/appShell.js";
import { materialsService, sitesService } from "../api.js";
import { navigate } from "../router.js";

const ELECTRICITY_FACTOR = 0.00005;
const GAS_FACTOR = 0.002;

const compareState = {
  loading: true,
  error: "",
  sites: [],
  materials: [],
  materialCostById: new Map(),
  selected: [null, null, null], // siteIds
};

export function ComparePage() {
  setTimeout(() => loadCompare(), 0);
  return renderShell();
}

async function loadCompare() {
  compareState.loading = true;
  compareState.error = "";
  rerender();

  try {
    const [sites, materials] = await Promise.all([sitesService.list(), materialsService.list()]);
    compareState.sites = sites || [];
    compareState.materials = materials || [];
    compareState.materialCostById = new Map(
      (compareState.materials || [])
        .map((m) => [Number(m.id), Number(m.carbonCostKgco2eM2 ?? 0)])
        .filter(([id]) => Number.isFinite(id))
    );
    compareState.loading = false;
    compareState.error = "";

    // pré-sélection: les 2 premiers sites si dispo, sans inventer de données
    if (compareState.sites.length && compareState.selected.every((x) => x == null)) {
      compareState.selected[0] = compareState.sites[0]?.id ?? null;
      compareState.selected[1] = compareState.sites[1]?.id ?? null;
    }
  } catch (e) {
    compareState.loading = false;
    compareState.error = e?.message || "Impossible de charger les sites";
    compareState.sites = [];
    compareState.materials = [];
    compareState.materialCostById = new Map();
  }
  rerender();
}

function rerender() {
  const root = document.getElementById("app");
  if (!root) return;
  root.innerHTML = renderShell();

  window.compareSelectSite = selectSite;
  window.compareClearSlot = clearSlot;
  window.compareAddSite = addSite;
  window.compareExportPdf = exportPdf;
}

function renderShell() {
  const topbarRight = `
    <div style="margin-left:auto;display:flex;gap:8px;">
      <button class="btn btn-outline btn-sm" type="button" onclick="window.compareAddSite()" ${compareState.loading ? "disabled" : ""}>+ Ajouter un site</button>
      <button class="btn btn-green btn-sm" type="button" onclick="window.compareExportPdf()" ${compareState.loading ? "disabled" : ""}>Exporter la comparaison</button>
    </div>`;

  const prepared = (compareState.sites || []).map((s) => enrichSiteMetrics(s, compareState.materialCostById));
  const selectedSites = compareState.selected
    .map((id) => prepared.find((s) => s.id === id) || null)
    .filter(Boolean);

  const analysis = computeComparison(selectedSites);
  const palette = getComparisonPalette(analysis.sites);

  const contentHtml = `
    <div style="display:flex;align-items:baseline;justify-content:space-between;margin-bottom:10px;">
      <div style="color:var(--text-muted);font-size:12px;font-weight:600;">
        ${analysis.sites.length} site(s) sélectionné(s) · Données backend
      </div>
    </div>
    <div class="comp-header">
      ${slotCard(0, prepared, palette)}
      ${slotCard(1, prepared, palette)}
      ${slotCard(2, prepared, palette)}
    </div>

    ${compareState.error ? `<div class="card" style="padding:14px 16px;border-left:4px solid var(--red);margin-bottom:16px;color:var(--red);font-weight:700;">Erreur backend: ${escapeHtml(compareState.error)}</div>` : ""}

    <div class="compare-panels">
      ${renderTotalBarsPanel(analysis, palette, compareState.loading)}
      ${renderRatioBarsPanel(analysis, palette, compareState.loading)}
    </div>

    ${renderDetailedTable(analysis, palette, compareState.loading)}
  `;

  return AppShell({
    activePath: "/compare",
    title: "Comparaison multi-sites",
    breadcrumb: `Analyse · <span>Comparaison</span>`,
    topbarRight,
    contentHtml,
  });
}

function slotCard(slotIndex, preparedSites, palette) {
  const siteId = compareState.selected[slotIndex];
  const site = preparedSites.find((s) => s.id === siteId) || null;

  const title = site ? escapeHtml(site.name || `Site ${slotIndex + 1}`) : `Sélectionnez un site`;
  const badge = site ? palette.badgesById.get(site.id) : null;
  const accentClass = site ? palette.accentClassById.get(site.id) : "comp-accent-neutral";

  const metaLine = site
    ? `${formatNumber(site.surface, 0)} m² · ${formatNumber(site.employees, 0)} emp.`
    : compareState.loading
      ? "Chargement…"
      : compareState.sites.length
        ? "—"
        : "Aucun site en base";

  const selector = `
    <div style="margin-top:10px;">
      <select class="field-select" onchange="window.compareSelectSite(${slotIndex}, this.value)" ${compareState.loading ? "disabled" : ""}>
        <option value="">—</option>
        ${(preparedSites || [])
          .map((s) => `<option value="${s.id}" ${String(s.id) === String(siteId) ? "selected" : ""}>${escapeHtml(s.name || `Site #${s.id}`)}</option>`)
          .join("")}
      </select>
      <div style="display:flex;justify-content:flex-end;margin-top:8px;">
        <button class="btn btn-outline btn-sm" type="button" onclick="window.compareClearSlot(${slotIndex})" ${compareState.loading ? "disabled" : ""}>Vider</button>
      </div>
    </div>
  `;

  if (!site) {
    return `
      <div class="comp-site-card ${accentClass}">
        <div class="comp-site-top">
          <div>
            <div class="comp-site-name">${title}</div>
            <div class="comp-site-sub">${escapeHtml(metaLine)}</div>
          </div>
        </div>
        ${selector}
      </div>
    `;
  }

  const co2TotalT = site.totalCo2;
  const co2PerM2Kg = site.surface > 0 ? (co2TotalT * 1000) / site.surface : 0;
  const co2PerEmployeeT = site.co2PerEmployee;
  const delta = palette.deltaById.get(site.id); // écart vs moyenne (pas N-1)

  return `
    <div class="comp-site-card ${accentClass}">
      <div class="comp-site-top">
        <div>
          <div class="comp-site-name">${escapeHtml(site.name || "Site")}</div>
          <div class="comp-site-sub">${escapeHtml(metaLine)}</div>
        </div>
        ${badge ? `<span class="comp-badge ${badge.variant}">${escapeHtml(badge.label)}</span>` : ""}
      </div>

      <div class="comp-metrics">
        ${metricRow("CO₂ total", `${formatNumber(co2TotalT, 0)} t`)}
        ${metricRow("CO₂ / m²", `${formatNumber(co2PerM2Kg, 1)} kg`)}
        ${metricRow("CO₂ / employé", `${formatNumber(co2PerEmployeeT, 2)} t`)}
        ${metricRow("Écart vs moyenne", delta ? delta : "—")}
      </div>

      <details class="comp-selector">
        <summary class="comp-selector-summary">Changer</summary>
        ${selector}
      </details>
    </div>
  `;
}

function metricRow(label, value) {
  return `
    <div class="comp-metric-row">
      <div class="comp-metric-label">${escapeHtml(label)}</div>
      <div class="comp-metric-val">${escapeHtml(value)}</div>
    </div>
  `;
}

function selectSite(slotIndex, rawId) {
  const id = rawId ? Number(rawId) : null;
  compareState.selected[slotIndex] = Number.isFinite(id) ? id : null;
  rerender();
}

function clearSlot(slotIndex) {
  compareState.selected[slotIndex] = null;
  rerender();
}

function enrichSiteMetrics(site, materialCostById) {
  const surface = Number(site.surface || 0);
  const employees = Number(site.employeeCount || 0);
  const electricity = Number(site.electricityKwh ?? site.energyConsumption ?? 0);
  const gas = Number(site.gasM3 || 0);

  const materialsKgCo2 = (site.materials || []).reduce((acc, m) => {
    const id = Number(m.materialId);
    const qty = Number(m.quantity || 0);
    const factor = Number(materialCostById?.get(id) ?? 0); // kgCO2e/m2 (colonne materials)
    if (!Number.isFinite(id) || !Number.isFinite(qty) || !Number.isFinite(factor)) return acc;
    return acc + qty * factor;
  }, 0);

  // Conversion kg -> t pour les KPI
  const construction = Math.max(materialsKgCo2 / 1000, 0);
  const operation = Math.max(electricity * ELECTRICITY_FACTOR + gas * GAS_FACTOR, 0);
  const totalCo2 = construction + operation;
  const co2PerM2 = surface > 0 ? totalCo2 / surface : 0;
  const co2PerEmployee = employees > 0 ? totalCo2 / employees : 0;

  return {
    ...site,
    surface,
    employees,
    construction,
    operation,
    totalCo2,
    co2PerM2,
    co2PerEmployee,
  };
}

function computeComparison(sites) {
  const ranked = [...sites].sort((a, b) => b.totalCo2 - a.totalCo2);
  const maxTotal = Math.max(...ranked.map((s) => s.totalCo2), 1);

  return {
    sites: ranked,
    maxTotal,
    bestPerM2: [...sites].sort((a, b) => a.co2PerM2 - b.co2PerM2)[0] || null,
    worstPerM2: [...sites].sort((a, b) => b.co2PerM2 - a.co2PerM2)[0] || null,
  };
}

function renderTotalBarsPanel(analysis, palette, loading) {
  return `
    <div class="card">
      <div class="chart-header">
        <div>
          <div class="chart-title">CO₂ total comparé (tCO₂e)</div>
        </div>
      </div>
      <div class="chart-area">
        ${loading ? `<div class="placeholder-text">Chargement…</div>` : analysis.sites.length ? renderBarChart(analysis.sites, (s) => s.totalCo2, (s) => `${formatNumber(s.totalCo2, 0)}`, palette) : `<div class="placeholder-text">Sélectionne des sites.</div>`}
      </div>
    </div>
  `;
}

function renderRatioBarsPanel(analysis, palette, loading) {
  return `
    <div class="card">
      <div class="chart-header">
        <div>
          <div class="chart-title">CO₂ / m² et CO₂ / employé</div>
        </div>
        <div class="chart-subtitle">Indicateurs comparés</div>
      </div>
      <div class="chart-area">
        ${loading ? `<div class="placeholder-text">Chargement…</div>` : analysis.sites.length ? renderGroupedBars(analysis.sites, palette) : `<div class="placeholder-text">Sélectionne des sites.</div>`}
        <div class="chart-legend" style="padding:12px 0 0;">
          <div class="legend-item"><span class="legend-dot" style="background:#1b4965;"></span>CO₂/m² (kg)</div>
          <div class="legend-item"><span class="legend-dot" style="background:#52b788;"></span>CO₂/emp (t)</div>
        </div>
      </div>
    </div>
  `;
}

function renderDetailedTable(analysis, palette, loading) {
  const sites = analysis.sites;
  if (loading) {
    return `
      <div class="card" style="margin-top:16px;">
        <div class="chart-header"><div><div class="chart-title">Tableau comparatif détaillé</div></div></div>
        <div class="chart-area"><div class="placeholder-text">Chargement…</div></div>
      </div>
    `;
  }
  if (sites.length < 2) {
    return `
      <div class="card" style="margin-top:16px;">
        <div class="chart-header"><div><div class="chart-title">Tableau comparatif détaillé</div></div></div>
        <div class="chart-area"><div class="placeholder-text">Sélectionne au moins 2 sites.</div></div>
      </div>
    `;
  }

  const cols = sites.slice(0, 3);

  const bestTotal = minBy(cols, (s) => s.totalCo2);
  const bestPerM2 = minBy(cols, (s) => (s.surface > 0 ? (s.totalCo2 * 1000) / s.surface : Number.POSITIVE_INFINITY));
  const bestPerEmp = minBy(cols, (s) => (s.employees > 0 ? s.co2PerEmployee : Number.POSITIVE_INFINITY));
  const bestConstructionShare = minBy(cols, (s) => (s.totalCo2 > 0 ? (s.construction / s.totalCo2) * 100 : Number.POSITIVE_INFINITY));
  const bestEnergy = minBy(cols, (s) => Number(s.electricityKwh || 0) + Number(s.gasM3 || 0));

  const header = `
    <thead>
      <tr>
        <th>Indicateur</th>
        ${cols.map((s) => `<th>${escapeHtml(shortName(s.name))}</th>`).join("")}
        <th>Meilleur</th>
      </tr>
    </thead>
  `;

  const bodyRows = [
    tableRow("CO₂ total (tCO₂e)", cols, (s) => formatNumber(s.totalCo2, 0), bestTotal),
    tableRow("CO₂ / m² (kgCO₂e/m²)", cols, (s) => (s.surface > 0 ? formatNumber((s.totalCo2 * 1000) / s.surface, 1) : "—"), bestPerM2),
    tableRow("CO₂ / employé (t/ETP)", cols, (s) => (s.employees > 0 ? formatNumber(s.co2PerEmployee, 2) : "—"), bestPerEmp),
    tableRow("Part construction (%)", cols, (s) => (s.totalCo2 > 0 ? `${formatNumber((s.construction / s.totalCo2) * 100, 0)}%` : "—"), bestConstructionShare),
    tableRow("Conso. énergie (kWh+m³)", cols, (s) => formatNumber(Number(s.electricityKwh || 0) + Number(s.gasM3 || 0), 0), bestEnergy),
  ]
    .map((r) => `<tr>${r}</tr>`)
    .join("");

  return `
    <div class="card" style="margin-top:16px;">
      <div class="chart-header">
        <div><div class="chart-title">Tableau comparatif détaillé</div></div>
      </div>
      <div class="table-wrap">
        <table>
          ${header}
          <tbody>
            ${bodyRows}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function tableRow(label, cols, renderValue, bestSite) {
  const bestPill = bestSite ? `<span class="badge badge-green">${escapeHtml(shortName(bestSite.name))}</span>` : `<span class="na">—</span>`;
  return `
    <td class="td-main">${escapeHtml(label)}</td>
    ${cols.map((s) => `<td class="td-mono">${escapeHtml(renderValue(s))}</td>`).join("")}
    <td>${bestPill}</td>
  `;
}

function renderBarChart(sites, getValue, getLabel, palette) {
  const values = sites.map(getValue);
  const max = Math.max(...values, 1);
  const chartHeightPx = 160;
  return `
    <div class="compare-bar-chart">
      ${sites
        .map((s) => {
          const v = Math.max(getValue(s), 0);
          const hPx = Math.max(Math.round((v / max) * chartHeightPx), 6);
          const color = palette.barColorById.get(s.id) || "#52b788";
          return `
            <div class="compare-bar">
              <div class="compare-bar-top">${escapeHtml(getLabel(s))}</div>
              <div class="compare-bar-pillar" style="height:${hPx}px; background:${color};"></div>
              <div class="compare-bar-name">${escapeHtml(shortName(s.name))}</div>
            </div>
          `;
        })
        .join("")}
    </div>
  `;
}

function renderGroupedBars(sites, palette) {
  const perM2Kg = sites.map((s) => (s.surface > 0 ? (s.totalCo2 * 1000) / s.surface : 0));
  const perEmpT = sites.map((s) => (s.employees > 0 ? s.co2PerEmployee : 0));
  const maxLeft = Math.max(...perM2Kg, 1);
  const maxRight = Math.max(...perEmpT, 1);

  return `
    <div class="compare-grouped">
      ${sites
        .map((s, idx) => {
          const a = perM2Kg[idx];
          const b = perEmpT[idx];
          const ha = Math.max((a / maxLeft) * 100, 3);
          const hb = Math.max((b / maxRight) * 100, 3);
          const base = palette.barColorById.get(s.id) || "#52b788";
          return `
            <div class="compare-group">
              <div class="compare-group-bars">
                <div class="compare-mini-bar" style="height:${ha}%; background:#1b4965;"></div>
                <div class="compare-mini-bar" style="height:${hb}%; background:${base}; opacity:0.9;"></div>
              </div>
              <div class="compare-group-label">${escapeHtml(shortName(s.name))}</div>
              <div class="compare-group-values">
                <span>${formatNumber(a, 0)}</span>
                <span>${formatNumber(b, 2)}</span>
              </div>
            </div>
          `;
        })
        .join("")}
    </div>
  `;
}

function getComparisonPalette(sites) {
  const byId = new Map();
  const accentClassById = new Map();
  const barColorById = new Map();
  const badgesById = new Map();
  const deltaById = new Map();

  const avg = sites.length ? sites.reduce((a, s) => a + Number(s.totalCo2 || 0), 0) / sites.length : 0;
  sites.forEach((s) => {
    const d = avg > 0 ? ((s.totalCo2 - avg) / avg) * 100 : 0;
    const sign = d >= 0 ? "+" : "";
    deltaById.set(s.id, avg > 0 ? `${sign}${formatNumber(d, 1)}%` : "—");
  });

  const worstTotal = sites[0] || null;
  const bestTotal = sites[sites.length - 1] || null;
  const bestRatio = [...sites].sort((a, b) => a.co2PerM2 - b.co2PerM2)[0] || null;

  sites.forEach((s) => {
    if (worstTotal && s.id === worstTotal.id) {
      accentClassById.set(s.id, "comp-accent-red");
      barColorById.set(s.id, "#e85a5a");
      badgesById.set(s.id, { label: "▲ Prioritaire", variant: "badge-red" });
      return;
    }
    if (bestRatio && s.id === bestRatio.id) {
      accentClassById.set(s.id, "comp-accent-green");
      barColorById.set(s.id, "#67c29a");
      badgesById.set(s.id, { label: "✓ Meilleur ratio", variant: "badge-green" });
      return;
    }
    if (bestTotal && s.id === bestTotal.id) {
      accentClassById.set(s.id, "comp-accent-yellow");
      barColorById.set(s.id, "#e1b24f");
      badgesById.set(s.id, { label: "À surveiller", variant: "badge-yellow" });
      return;
    }
    accentClassById.set(s.id, "comp-accent-neutral");
    barColorById.set(s.id, "#7aa89a");
  });

  return { byId, accentClassById, barColorById, badgesById, deltaById };
}

function minBy(list, selector) {
  let best = null;
  let bestVal = Number.POSITIVE_INFINITY;
  list.forEach((item) => {
    const v = Number(selector(item));
    if (Number.isFinite(v) && v < bestVal) {
      bestVal = v;
      best = item;
    }
  });
  return best;
}

function shortName(name) {
  const n = String(name || "").trim();
  if (!n) return "—";
  return n.length > 14 ? `${n.slice(0, 12)}…` : n;
}

function addSite() {
  navigate("/sites/nouveau");
}

function exportPdf() {
  const prepared = (compareState.sites || []).map((s) => enrichSiteMetrics(s, compareState.materialCostById));
  const selectedSites = compareState.selected
    .map((id) => prepared.find((s) => s.id === id) || null)
    .filter(Boolean);

  if (selectedSites.length < 2) {
    alert("Sélectionne au moins 2 sites pour exporter la comparaison.");
    return;
  }

  const analysis = computeComparison(selectedSites);
  const palette = getComparisonPalette(analysis.sites);
  const html = buildPdfHtml(analysis, palette);

  const w = window.open("", "_blank", "noopener,noreferrer,width=1100,height=900");
  if (!w) {
    alert("Impossible d'ouvrir la fenêtre d'export (popup bloquée).");
    return;
  }

  w.document.open();
  w.document.write(html);
  w.document.close();
  w.focus();

  setTimeout(() => w.print(), 250);
}

function buildPdfHtml(analysis, palette) {
  const now = new Date();
  const dateLabel = now.toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" });
  const cards = analysis.sites.slice(0, 3).map((site, idx) => slotCardPdf(idx, site, palette)).join("");

  return `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Export comparaison — CarbonTrack</title>
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="/src/styles/app.css" />
    <style>
      body { background: #ffffff; }
      .export-wrap { padding: 20px; }
      .export-head { display:flex; align-items:baseline; justify-content:space-between; margin-bottom: 12px; }
      .export-title { font-size: 18px; font-weight: 800; color: var(--text-primary); }
      .export-meta { font-size: 12px; color: var(--text-muted); font-weight: 600; }
      .comp-selector { display:none !important; }
      @media print {
        body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .export-wrap { padding: 0; }
        .card { break-inside: avoid; }
      }
    </style>
  </head>
  <body>
    <div class="export-wrap">
      <div class="export-head">
        <div class="export-title">Comparaison multi-sites</div>
        <div class="export-meta">${escapeHtml(dateLabel)}</div>
      </div>
      <div class="comp-header">
        ${cards}
      </div>
      <div class="compare-panels">
        ${renderTotalBarsPanel(analysis, palette, false)}
        ${renderRatioBarsPanel(analysis, palette, false)}
      </div>
      ${renderDetailedTable(analysis, palette, false)}
    </div>
  </body>
</html>`;
}

function slotCardPdf(slotIndex, site, palette) {
  if (!site) return "";
  const badge = palette.badgesById.get(site.id);
  const accentClass = palette.accentClassById.get(site.id) || "comp-accent-neutral";
  const metaLine = `${formatNumber(site.surface, 0)} m² · ${formatNumber(site.employees, 0)} emp.`;
  const co2PerM2Kg = site.surface > 0 ? (site.totalCo2 * 1000) / site.surface : 0;
  const delta = palette.deltaById.get(site.id);

  return `
    <div class="comp-site-card ${accentClass}">
      <div class="comp-site-top">
        <div>
          <div class="comp-site-name">${escapeHtml(site.name || `Site ${slotIndex + 1}`)}</div>
          <div class="comp-site-sub">${escapeHtml(metaLine)}</div>
        </div>
        ${badge ? `<span class="comp-badge ${badge.variant}">${escapeHtml(badge.label)}</span>` : ""}
      </div>
      <div class="comp-metrics">
        ${metricRow("CO₂ total", `${formatNumber(site.totalCo2, 0)} t`)}
        ${metricRow("CO₂ / m²", `${formatNumber(co2PerM2Kg, 1)} kg`)}
        ${metricRow("CO₂ / employé", `${formatNumber(site.co2PerEmployee, 2)} t`)}
        ${metricRow("Écart vs moyenne", delta ? delta : "—")}
      </div>
    </div>
  `;
}

function formatNumber(value, precision = 2) {
  return Number(value || 0).toLocaleString("fr-FR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: precision,
  });
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

