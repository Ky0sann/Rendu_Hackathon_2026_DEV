import { AppShell } from "../components/appShell.js";

export function HistoryPage() {
  const topbarRight = `
    <div style="margin-left:auto;display:flex;gap:8px;">
      <button class="btn btn-outline" type="button" onclick="return false;">Filtrer</button>
      <button class="btn btn-green" type="button" onclick="return false;">📥 Export CSV</button>
    </div>
  `;

  const contentHtml = `
    <div class="card" style="margin-bottom:16px;">
      <div class="chart-header">
        <div>
          <div class="chart-title">Historique / Reporting</div>
          <div class="chart-subtitle">Événements, calculs, exports</div>
        </div>
      </div>
      <div class="chart-area">
        <div class="placeholder-text">Données non chargées.</div>
      </div>
    </div>

    <div class="card">
      <div class="chart-header">
        <div>
          <div class="chart-title">Timeline</div>
          <div class="chart-subtitle">Activité alimentée par le backend</div>
        </div>
      </div>
      <div class="chart-area">
        <div class="timeline-item">
          <div class="timeline-dot" aria-hidden="true"></div>
          <div>
            <div class="timeline-date">—</div>
            <div class="timeline-title">Aucun événement affiché</div>
            <div class="timeline-desc">Pas de données factices : la timeline s'affichera après intégration API.</div>
          </div>
        </div>
      </div>
    </div>
  `;

  return AppShell({
    activePath: "/history",
    title: "Historique",
    breadcrumb: `Rapports · <span>Historique</span>`,
    topbarRight,
    contentHtml,
  });
}

