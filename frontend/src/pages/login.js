import { href, navigate } from "../router.js";
import { login } from "../api.js";

export function LoginPage() {
  setTimeout(() => attachLoginHandlers(), 0);
  return `
  <div class="login">
    <div class="login-left">
      <div class="login-circles"></div>
      <div class="login-circles2"></div>
      <div class="login-logo">
        <div class="login-logo-icon" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"></path>
            <path d="M12 8v8M8 12h8"></path>
          </svg>
        </div>
        <div>
          <div class="login-logo-text">KODA</div>
          <div class="login-logo-sub">Plateforme ESG</div>
        </div>
      </div>

      <div class="login-tagline">Suivez et réduisez votre <span>empreinte</span> carbone.</div>

      <div class="login-stats" aria-hidden="true">
        <div class="login-stat">
          <div class="login-stat-val">—</div>
          <div class="login-stat-label">Sites</div>
        </div>
        <div class="login-stat">
          <div class="login-stat-val">—</div>
          <div class="login-stat-label">tCO₂e</div>
        </div>
      </div>
    </div>

    <div class="login-right">
      <div class="login-form-box">
        <div class="login-title">Connexion</div>
        <div class="login-subtitle">Accédez à votre espace KODA</div>

        <div class="form-group">
          <label class="form-label" for="email">Email</label>
          <div class="form-input-icon">
            <span class="icon" aria-hidden="true">✉️</span>
            <input id="login-email" class="form-input" placeholder="email@entreprise.com" autocomplete="username" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="password">Mot de passe</label>
          <div class="form-input-icon">
            <span class="icon" aria-hidden="true">🔒</span>
            <input id="login-password" class="form-input" placeholder="••••••••" type="password" autocomplete="current-password" />
          </div>
        </div>

        <div class="login-forgot"><a href="#" onclick="return false;">Mot de passe oublié ?</a></div>

        <button id="login-submit" class="btn-primary" style="width: 100%; border: none; cursor: pointer;">
          Se connecter
        </button>

        <div class="login-signup-link" style="margin-top: 20px; text-align: center; font-size: 0.9rem; color: #666;">
          Pas encore de compte ? <a href="${href("/signup")}" style="color: #2e7d32; font-weight: 600; text-decoration: none;">S'inscrire</a>
        </div>
      </div>
    </div>
  </div>
  `;
}

function attachLoginHandlers() {
  const btn = document.getElementById("login-submit");
  if (!btn) return;

  btn.onclick = async () => {
    const email = document.getElementById("login-email")?.value || "";
    const password = document.getElementById("login-password")?.value || "";
    btn.disabled = true;
    btn.textContent = "Connexion…";

    try {
      const res = await login(email.trim(), password);
      if (res?.token) localStorage.setItem("token", res.token);
      localStorage.setItem("userEmail", email.trim());
      navigate("/dashboard");
    } catch (e) {
      alert("❌ " + (e?.message || "Login failed"));
      btn.disabled = false;
      btn.textContent = "Se connecter";
    }
  };
}

