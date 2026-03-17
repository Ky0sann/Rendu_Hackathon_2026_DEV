import { AppShell } from "../components/appShell.js";
import { historyService, sitesService } from "../api.js";

export function HistoryPage() {
  setTimeout(() => loadHistory(), 0);
  return renderShell();
}

const historyState = {
  loading: true,
  error: "",
  sites: [],
  selectedSiteId: null,
  points: [],
  viewMode: "annuel", // mensuel | annuel | trimestriel (UI)
};

async function loadHistory() {
  historyState.loading = true;
  historyState.error = "";
  rerender();

  try {
    historyState.sites = (await sitesService.list()) || [];
    const preferred = Number(localStorage.getItem("historySiteId") || 0) || null;
    historyState.selectedSiteId = preferred ?? (historyState.sites[0]?.id ?? null);

    if (historyState.selectedSiteId != null) {
      historyState.points = (await historyService.listForSite(historyState.selectedSiteId)) || [];
    } else {
      historyState.points = [];
    }

    historyState.loading = false;
    rerender();
  } catch (e) {
    historyState.loading = false;
    historyState.error = e?.message || "Impossible de charger l'historique";
    historyState.points = [];
    rerender();
  }
}

function rerender() {
  const root = document.getElementById("app");
  if (!root) return;
  root.innerHTML = renderShell();

  window.historySelectSite = selectSite;
  window.historySetMode = setMode;
  window.historyExportPdf = exportPdf;
}

function renderShell() {
  const topbarRight = `
    <div style="margin-left:auto;display:flex;gap:8px;align-items:center;">
      <select class="field-select" style="min-width:220px;" onchange="window.historySelectSite(this.value)" ${historyState.loading ? "disabled" : ""}>
        ${(historyState.sites || []).map((s) => `<option value="${s.id}" ${String(s.id) === String(historyState.selectedSiteId) ? "selected" : ""}>${escapeHtml(s.name || `Site #${s.id}`)}</option>`).join("")}
      </select>
    </div>
  `;

  const points = normalizePoints(historyState.points || []);
  const summary = computeSummary(points);

  const contentHtml = `
    ${historyState.error ? `<div class="card" style="padding:14px 16px;border-left:4px solid var(--red);margin-bottom:16px;color:var(--red);font-weight:700;">Erreur backend: ${escapeHtml(historyState.error)}</div>` : ""}

    <div class="history-grid">
      <div class="card">
        <div class="chart-header">
          <div>
            <div class="chart-title">Évolution annuelle des émissions (tCO₂e)</div>
            <div class="chart-subtitle">${escapeHtml(getSubtitle())}</div>
          </div>
          <div class="tabs" style="margin-left:auto;">
            ${tab("mensuel", "Mensuel")}
            ${tab("annuel", "Annuel")}
            ${tab("trimestriel", "Trimestriel")}
          </div>
        </div>
        <div class="chart-area">
          ${historyState.loading ? `<div class="placeholder-text">Chargement…</div>` : points.length ? renderLineChart(points) : `<div class="placeholder-text">Aucun historique. Modifie un site (page “Modifier un site”) pour créer des snapshots.</div>`}
        </div>
      </div>

      <div class="card">
        <div class="chart-header">
          <div>
            <div class="chart-title">Résumé exécutif</div>
            <div class="chart-subtitle">Progression</div>
          </div>
        </div>
        <div class="chart-area">
          ${renderExecutiveSummary(summary)}
        </div>
      </div>
    </div>

    <div class="history-lower">
      <div class="card">
        <div class="chart-header">
          <div>
            <div class="chart-title">Événements & Snapshots</div>
            <div class="chart-subtitle">Chaque modification crée une entrée</div>
          </div>
        </div>
        <div class="chart-area">
          ${renderEvents(points)}
        </div>
      </div>
    </div>
  `;

  return AppShell({
    activePath: "/history",
    title: "Historique & Reporting",
    breadcrumb: `Tous les sites · <span>Historique</span>`,
    topbarRight,
    contentHtml,
  });
}

function selectSite(rawId) {
  const id = rawId ? Number(rawId) : null;
  historyState.selectedSiteId = Number.isFinite(id) ? id : null;
  localStorage.setItem("historySiteId", String(historyState.selectedSiteId || ""));
  loadHistory();
}

function setMode(mode) {
  historyState.viewMode = mode;
  rerender();
}

function tab(id, label) {
  const active = historyState.viewMode === id ? "active" : "";
  return `<div class="tab ${active}" onclick="window.historySetMode('${id}')">${escapeHtml(label)}</div>`;
}

function getSubtitle() {
  const site = (historyState.sites || []).find((s) => s.id === historyState.selectedSiteId);
  return `${site?.name || "Site"} · Snapshots (${historyState.viewMode})`;
}

function normalizePoints(points) {
  return (points || [])
    .filter((p) => p && p.calculatedAt)
    .map((p) => ({
      ...p,
      totalCo2: Number(p.totalCo2 || 0),
      constructionCo2: Number(p.constructionCo2 || 0),
      operationCo2: Number(p.operationCo2 || 0),
      ts: new Date(p.calculatedAt).getTime(),
    }))
    .sort((a, b) => a.ts - b.ts);
}

function computeSummary(points) {
  if (!points.length) return { pct: null, start: null, end: null, delta: null };
  const start = points[0].totalCo2;
  const end = points[points.length - 1].totalCo2;
  const delta = end - start;
  const pct = start > 0 ? (delta / start) * 100 : null;
  return { pct, start, end, delta };
}

function renderExecutiveSummary(summary) {
  if (summary.pct == null) {
    return `<div class="placeholder-text">Pas assez de points pour calculer une progression.</div>`;
  }

  const good = summary.pct < 0;
  const pillClass = good ? "history-pill-good" : "history-pill-bad";
  const sign = summary.pct > 0 ? "+" : "";
  return `
    <div class="history-exec ${pillClass}">
      <div class="history-exec-label">PROGRESSION</div>
      <div class="history-exec-val">${sign}${formatNumber(summary.pct, 1)}%</div>
      <div class="history-exec-sub">Soit ${formatNumber(summary.delta, 2)} tCO₂e</div>
      <div class="history-exec-list">
        <div class="history-exec-row"><span>Début</span><strong>${formatNumber(summary.start, 2)} t</strong></div>
        <div class="history-exec-row"><span>Fin</span><strong>${formatNumber(summary.end, 2)} t</strong></div>
      </div>
    </div>
  `;
}

function renderEvents(points) {
  if (!points.length) return `<div class="placeholder-text">Aucun événement.</div>`;

  const rows = points
    .slice()
    .reverse()
    .slice(0, 12)
    .map((p, idx, arr) => {
      const prev = arr[idx + 1];
      const delta = prev ? p.totalCo2 - prev.totalCo2 : 0;
      const sign = delta > 0 ? "+" : "";
      const tagClass = delta > 0 ? "badge-red" : delta < 0 ? "badge-green" : "badge-gray";
      const tag = prev ? `${sign}${formatNumber(delta, 2)} t` : "snapshot";
      return `
        <div class="history-event">
          <div class="history-event-left">
            <div class="event-tag badge ${tagClass}">${escapeHtml(tag)}</div>
            <div>
              <div class="history-event-title">Mise à jour du site (snapshot)</div>
              <div class="history-event-desc">Total: <strong>${formatNumber(p.totalCo2, 2)} tCO₂e</strong> · Construction: ${formatNumber(p.constructionCo2, 2)} t · Exploitation: ${formatNumber(p.operationCo2, 2)} t</div>
              <div class="history-event-date">${escapeHtml(formatDate(p.calculatedAt))}</div>
            </div>
          </div>
        </div>
      `;
    })
    .join("");

  return `<div class="history-events">${rows}</div>`;
}

function renderLineChart(points) {
  const w = 900;
  const h = 260;
  const pad = 34;
  const xs = points.map((p) => p.ts);
  const ys = points.map((p) => p.totalCo2);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const dx = Math.max(maxX - minX, 1);
  const dy = Math.max(maxY - minY, 1);

  const x = (t) => pad + ((t - minX) / dx) * (w - pad * 2);
  const y = (v) => h - pad - ((v - minY) / dy) * (h - pad * 2);

  const d = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${x(p.ts).toFixed(1)} ${y(p.totalCo2).toFixed(1)}`)
    .join(" ");

  const area = `${d} L ${x(points[points.length - 1].ts).toFixed(1)} ${(h - pad).toFixed(1)} L ${x(points[0].ts).toFixed(1)} ${(h - pad).toFixed(1)} Z`;

  const last = points[points.length - 1];
  const ticks = computeXTicks(points);

  const gridLines = [0, 0.33, 0.66, 1].map((t) => {
    const yPos = pad + t * (h - pad * 2);
    return `<line x1="${pad}" y1="${yPos.toFixed(1)}" x2="${(w - pad).toFixed(1)}" y2="${yPos.toFixed(1)}" stroke="#e4ede8" stroke-width="1"/>`;
  }).join("");

  const tickLabels = ticks
    .map((tick) => {
      const tx = x(tick.ts);
      return `<text x="${tx.toFixed(1)}" y="${(h - 12).toFixed(1)}" text-anchor="middle" font-size="11" fill="#8fa89a">${escapeHtml(tick.label)}</text>`;
    })
    .join("");

  const pointsDots = points
    .map((p) => {
      const cx = x(p.ts);
      const cy = y(p.totalCo2);
      const label = `${formatDate(p.calculatedAt)} · ${formatNumber(p.totalCo2, 2)} tCO₂e`;
      return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="4" fill="#2d6a4f" stroke="white" stroke-width="2"><title>${escapeHtml(label)}</title></circle>`;
    })
    .join("");

  return `
    <svg viewBox="0 0 ${w} ${h}" width="100%" height="260" role="img" aria-label="Évolution des émissions">
      <defs>
        <linearGradient id="histGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#52b788" stop-opacity="0.25"></stop>
          <stop offset="100%" stop-color="#52b788" stop-opacity="0"></stop>
        </linearGradient>
      </defs>
      ${gridLines}
      <path d="${area}" fill="url(#histGrad)"></path>
      <path d="${d}" fill="none" stroke="#2d6a4f" stroke-width="3" stroke-linecap="round"></path>
      ${pointsDots}
      <text x="${(x(last.ts) - 8).toFixed(1)}" y="${(y(last.totalCo2) - 12).toFixed(1)}" font-size="13" font-weight="800" fill="#1a2e22" text-anchor="end">${formatNumber(last.totalCo2, 2)}</text>
      ${tickLabels}
    </svg>
  `;
}

function computeXTicks(points) {
  if (!points.length) return [];
  if (points.length <= 4) {
    return points.map((p) => ({ ts: p.ts, label: formatShortDate(p.calculatedAt) }));
  }
  const first = points[0];
  const last = points[points.length - 1];
  const mid1 = points[Math.floor((points.length - 1) / 3)];
  const mid2 = points[Math.floor(((points.length - 1) * 2) / 3)];
  const raw = [first, mid1, mid2, last];
  const uniq = [];
  const seen = new Set();
  raw.forEach((p) => {
    if (seen.has(p.ts)) return;
    seen.add(p.ts);
    uniq.push({ ts: p.ts, label: formatShortDate(p.calculatedAt) });
  });
  return uniq;
}

function formatShortDate(iso) {
  const d = new Date(iso);
  // ex: "17 mars" ou "mars 2026" selon l'espace disponible
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" }).replace(".", "");
}

function exportPdf() {
  if (historyState.loading) return;
  const points = normalizePoints(historyState.points || []);
  const summary = computeSummary(points);
  const html = buildPdfHtml(points, summary);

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

function buildPdfHtml(points, summary) {
  const now = new Date();
  const dateLabel = now.toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" });

  return `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Rapport — CarbonTrack</title>
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="/src/styles/app.css" />
    <style>
      body { background: #fff; }
      .export-wrap { padding: 20px; }
      @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
    </style>
  </head>
  <body>
    <div class="export-wrap">
      <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:12px;">
        <div style="font-size:18px;font-weight:900;">Historique & Reporting</div>
        <div style="font-size:12px;color:var(--text-muted);font-weight:600;">${escapeHtml(dateLabel)}</div>
      </div>
      <div class="card" style="margin-bottom:12px;">
        <div class="chart-header"><div><div class="chart-title">Évolution (tCO₂e)</div></div></div>
        <div class="chart-area">${points.length ? renderLineChart(points) : `<div class="placeholder-text">Aucun historique.</div>`}</div>
      </div>
      <div class="card" style="margin-bottom:12px;">
        <div class="chart-header"><div><div class="chart-title">Résumé exécutif</div></div></div>
        <div class="chart-area">${renderExecutiveSummary(summary)}</div>
      </div>
      <div class="card">
        <div class="chart-header"><div><div class="chart-title">Événements</div></div></div>
        <div class="chart-area">${renderEvents(points)}</div>
      </div>
    </div>
  </body>
</html>`;
}

function formatNumber(value, precision = 2) {
  return Number(value || 0).toLocaleString("fr-FR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: precision,
  });
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" });
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

