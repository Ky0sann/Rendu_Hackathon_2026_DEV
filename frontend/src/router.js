import { LoginPage } from "./pages/login.js";
import { SignupPage } from "./pages/signup.js";
import { DashboardPage } from "./pages/dashboard.js";
import { SiteFormPage } from "./pages/siteForm.js";
import { SiteEditPage } from "./pages/siteEdit.js";
import { SiteDetailPage } from "./pages/siteDetail.js";
import { ComparePage } from "./pages/compare.js";
import { HistoryPage } from "./pages/history.js";

const routes = {
  "/login": LoginPage,
  "/signup": SignupPage,
  "/dashboard": DashboardPage,
  "/sites/nouveau": SiteFormPage,
  "/sites/modifier": SiteEditPage,
  "/sites/detail": SiteDetailPage,
  "/compare": ComparePage,
  "/history": HistoryPage,
};

function normalizeHash(hash) {
  const raw = (hash || "").replace(/^#/, "").trim();
  if (!raw) return "/login";
  if (!raw.startsWith("/")) return `/${raw}`;
  return raw;
}

export function href(path) {
  return `#${path}`;
}

export function navigate(path) {
  window.location.hash = href(path);
}

export function renderRoute(rootEl) {
  const path = normalizeHash(window.location.hash);
  const render = routes[path] ?? routes["/login"];
  rootEl.innerHTML = render({ path });
}

