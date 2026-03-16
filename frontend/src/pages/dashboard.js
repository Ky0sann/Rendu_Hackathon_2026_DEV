import { AppShell } from "../components/appShell.js";

export function DashboardPage() {
  const topbarRight = `
    <div class="topbar-search" style="margin-left:auto;">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8fa89a" stroke-width="2" aria-hidden="true">
        <circle cx="11" cy="11" r="8"></circle>
        <path d="M21 21l-4.35-4.35"></path>
      </svg>
      <input placeholder="Rechercher un site, une métrique..." />
    </div>
    <div class="topbar-actions">
      <div class="topbar-filter" role="button" aria-disabled="true">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <rect x="3" y="4" width="18" height="18" rx="2"></rect>
          <path d="M16 2v4M8 2v4M3 10h18"></path>
        </svg>
        Période — <span class="na">à charger</span>
      </div>
      <div class="topbar-filter" role="button" aria-disabled="true">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"></path>
        </svg>
        Sites — <span class="na">à charger</span>
      </div>
      <div class="icon-btn notif-dot" aria-label="Notifications">🔔</div>
      <div class="avatar" style="width:36px;height:36px;font-size:13px;cursor:pointer;" aria-label="Profil">—</div>
    </div>
  `;

  const contentHtml = `
    <div class="kpi-row">
      ${kpiCard("🌍 CO₂ total", "—", "tCO₂e", "En attente de données")}
      ${kpiCard("🏗️ CO₂ construction", "—", "tCO₂e", "En attente de données")}
      ${kpiCard("⚡ CO₂ exploitation", "—", "tCO₂e", "En attente de données")}
      ${kpiCard("📐 CO₂ / m²", "—", "kgCO₂e/m²", "En attente de données")}
      ${kpiCard("👤 CO₂ / employé", "—", "tCO₂e/ETP", "En attente de données")}
    </div>

    <div class="chart-grid">
      ${emptyCard("Évolution des émissions", "CO₂ total · période", "Données non chargées")}
      ${emptyCard("Répartition", "Construction / Exploitation", "Données non chargées")}
      ${emptyCard("Par catégorie", "kgCO₂e", "Données non chargées")}
    </div>

    <div class="bottom-row">
      <div class="card">
        <div class="chart-header">
          <div><div class="chart-title">Sites</div><div class="chart-subtitle">Liste alimentée par le backend</div></div>
          <button class="btn btn-outline btn-sm" type="button" onclick="return false;">Voir tous les sites</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Site</th><th>CO₂ total</th><th>CO₂/m²</th><th>Variation</th><th>Statut</th></tr></thead>
            <tbody>
              <tr>
                <td colspan="5" class="placeholder-text" style="padding:16px;">Aucune donnée affichée (pas de données factices).</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="card" style="display:flex;flex-direction:column;">
        <div class="chart-header" style="padding-bottom:12px;">
          <div><div class="chart-title">🎯 Recommandations</div><div class="chart-subtitle">Leviers proposés par le backend</div></div>
        </div>
        <div style="padding:0 16px 16px;flex:1;">
          <div class="placeholder-text">Données non chargées.</div>
        </div>
      </div>
    </div>
  `;

  return AppShell({
    activePath: "/dashboard",
    title: "Tableau de bord",
    breadcrumb: `Vue d'ensemble · <span>Tous les sites</span>`,
    topbarRight,
    contentHtml,
  });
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

function emptyCard(title, subtitle, body) {
  return `
    <div class="card">
      <div class="chart-header">
        <div>
          <div class="chart-title">${title}</div>
          <div class="chart-subtitle">${subtitle}</div>
        </div>
      </div>
      <div class="chart-area">
        <div class="placeholder-text">${body}</div>
      </div>
    </div>
  `;
}

