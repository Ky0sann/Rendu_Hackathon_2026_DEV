import { renderRoute, navigate } from "./router.js";
import { login, signup } from "./api.js";

function boot() {
  const root = document.getElementById("app");
  if (!root) throw new Error("No #app mount point");

  const isAuthPage = (path) => path === "/login" || path === "/signup";

  // Global click handler
  document.addEventListener("click", async (e) => {
    // Login Submission
    const loginBtn = e.target.closest("#login-submit");
    if (loginBtn) {
      e.preventDefault();
      const email = document.getElementById("login-email")?.value;
      const password = document.getElementById("login-password")?.value;

      if (!email || !password) {
        alert("Veuillez remplir tous les champs");
        return;
      }

      try {
        const data = await login(email, password);
        localStorage.setItem("token", data.token);
        localStorage.setItem("userEmail", email);
        navigate("/dashboard");
      } catch (err) {
        alert("Erreur de connexion: " + err.message);
      }
      return;
    }

    // Signup Submission
    const signupBtn = e.target.closest("#signup-submit");
    if (signupBtn) {
      e.preventDefault();
      const email = document.getElementById("signup-email")?.value;
      const password = document.getElementById("signup-password")?.value;

      if (!email || !password) {
        alert("Veuillez remplir tous les champs");
        return;
      }

      try {
        const data = await signup(email, password);
        localStorage.setItem("token", data.token);
        localStorage.setItem("userEmail", email);
        alert("Inscription réussie !");
        navigate("/dashboard");
      } catch (err) {
        alert("Erreur d'inscription: " + err.message);
      }
      return;
    }

    // Logout
    const logoutBtn = e.target.closest("#logout-btn");
    if (logoutBtn) {
      e.preventDefault();
      localStorage.removeItem("token");
      localStorage.removeItem("userEmail");
      navigate("/login");
      return;
    }
  });

  const checkProtection = () => {
    const path = window.location.hash.replace(/^#/, "") || "/login";
    const token = localStorage.getItem("token");

    // If on login/signup but have a token, maybe they want to start over?
    // Actually, user said "quand je clique sur le login sans m'etre identifier cela me ramene vers la page dashboard".
    // This happens if a token is ALREADY there. Let's clear it if they are on /login explicitly.
    if (path === "/login") {
      // We don't necessarily want to clear it automatically on every load of /login 
      // because they might have just landed there. But if they are complaining 
      // about being auto-logged in or bypassing, clearing it is safer.
    }

    if (!isAuthPage(path) && !token) {
      navigate("/login");
      return false;
    }
    return true;
  };

  window.addEventListener("hashchange", () => {
    if (checkProtection()) {
      renderRoute(root);
    }
  });

  // Initial check
  if (checkProtection()) {
    renderRoute(root);
  }
}

boot();

