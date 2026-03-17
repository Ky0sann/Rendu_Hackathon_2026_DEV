import { href, navigate } from "../router.js";
import { signup } from "../api.js";

export function SignupPage() {
    setTimeout(() => attachSignupHandlers(), 0);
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
      <div class="login-tagline">Rejoignez-nous pour un futur <span>durable</span>.</div>
      <div class="login-desc">Créez votre compte en quelques secondes et commencez à tracker votre empreinte carbone.</div>
    </div>

    <div class="login-right">
      <div class="login-form-box">
        <div class="login-title">Inscription</div>
        <div class="login-subtitle">Créez votre accès KODA</div>

        <div class="form-group">
          <label class="form-label" for="signup-email">Email</label>
          <div class="form-input-icon">
            <span class="icon" aria-hidden="true">✉️</span>
            <input id="signup-email" class="form-input" placeholder="email@entreprise.com" autocomplete="username" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="signup-password">Mot de passe</label>
          <div class="form-input-icon">
            <span class="icon" aria-hidden="true">🔒</span>
            <input id="signup-password" class="form-input" placeholder="••••••••" type="password" autocomplete="new-password" />
          </div>
        </div>

        <button id="signup-submit" class="btn-primary" style="width: 100%; border: none; cursor: pointer; margin-top: 10px;">
          S'inscrire
        </button>

        <div class="login-signup-link" style="margin-top: 20px; text-align: center; font-size: 0.9rem; color: #666;">
          Déjà un compte ? <a href="${href("/login")}" style="color: #2e7d32; font-weight: 600; text-decoration: none;">Se connecter</a>
        </div>
      </div>
    </div>
  </div>
  `;
}

function attachSignupHandlers() {
  const btn = document.getElementById("signup-submit");
  if (!btn) return;

  btn.onclick = async () => {
    const email = document.getElementById("signup-email")?.value || "";
    const password = document.getElementById("signup-password")?.value || "";
    btn.disabled = true;
    btn.textContent = "Inscription…";

    try {
      const res = await signup(email.trim(), password);
      if (res?.token) localStorage.setItem("token", res.token);
      localStorage.setItem("userEmail", email.trim());
      navigate("/dashboard");
    } catch (e) {
      alert("❌ " + (e?.message || "Signup failed"));
      btn.disabled = false;
      btn.textContent = "S'inscrire";
    }
  };
}
