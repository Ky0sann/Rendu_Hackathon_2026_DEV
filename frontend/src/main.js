import { renderRoute } from "./router.js";

function boot() {
  const root = document.getElementById("app");
  if (!root) throw new Error("No #app mount point");

  window.addEventListener("hashchange", () => renderRoute(root));
  renderRoute(root);
}

boot();

