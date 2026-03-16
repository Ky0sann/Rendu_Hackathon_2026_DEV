import { href } from "../router.js";

function navItem({ label, icon, to, activePath, badge }) {
  const active = activePath === to ? "active" : "";
  const badgeHtml = badge ? `<span class="nav-badge">${badge}</span>` : "";
  return `<a class="nav-item ${active}" href="${href(to)}"><span class="nav-icon">${icon}</span>${label}${badgeHtml}</a>`;
}

export function AppShell({ activePath, title, breadcrumb, topbarRight, contentHtml }) {
  return `
  <div class="app-shell">
    <aside class="sidebar">
      <div class="sidebar-logo">
        <div class="logo-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" aria-hidden="true">
            <circle cx="12" cy="12" r="10"></circle>
            <path d="M12 6v6l4 2"></path>
          </svg>
        </div>
        <div>
          <div class="logo-text">CarbonTrack</div>
          <div class="logo-badge">BETA</div>
        </div>
      </div>

      <div class="sidebar-section">
        <div class="sidebar-section-label">Vue globale</div>
        ${navItem({ label: "Tableau de bord", icon: "📊", to: "/dashboard", activePath })}
        ${navItem({ label: "Mes sites", icon: "🏢", to: "/sites/nouveau", activePath })}
        ${navItem({ label: "Comparaison", icon: "⚖️", to: "/compare", activePath })}
        ${navItem({ label: "Historique", icon: "📈", to: "/history", activePath })}
      </div>

      <div class="sidebar-section">
        <div class="sidebar-section-label">Analyse</div>
        <div class="nav-item" role="link" aria-disabled="true"><span class="nav-icon">🏗️</span>Construction</div>
        <div class="nav-item" role="link" aria-disabled="true"><span class="nav-icon">⚡</span>Exploitation</div>
        <div class="nav-item" role="link" aria-disabled="true"><span class="nav-icon">🚗</span>Mobilité</div>
        <div class="nav-item" role="link" aria-disabled="true"><span class="nav-icon">🌿</span>Réductions</div>
      </div>

      <div class="sidebar-section">
        <div class="sidebar-section-label">Rapports</div>
        <div class="nav-item" role="link" aria-disabled="true"><span class="nav-icon">📄</span>Rapports PDF</div>
        <div class="nav-item" role="link" aria-disabled="true"><span class="nav-icon">⚙️</span>Paramètres</div>
      </div>

      <div class="sidebar-footer">
        <div class="sidebar-user">
          <div class="avatar">${(localStorage.getItem("userEmail") || "U").substring(0, 1).toUpperCase()}</div>
          <div class="sidebar-user-info">
            <div class="sidebar-user-name">${localStorage.getItem("userEmail") || "Utilisateur"}</div>
            <div class="sidebar-user-role">Connecté</div>
          </div>
        </div>
        <a href="#" id="logout-btn" class="nav-item" style="margin-top: 10px; color: #d32f2f;">
          <span class="nav-icon">🚪</span>Déconnexion
        </a>
      </div>
    </aside>

    <div class="main-area">
      <div class="topbar">
        <div>
          <div class="topbar-title">${title}</div>
          <div class="topbar-breadcrumb">${breadcrumb}</div>
        </div>
        ${topbarRight ?? ""}
      </div>
      <div class="page-content">
        ${contentHtml}
      </div>
    </div>
  </div>
  `;
}

