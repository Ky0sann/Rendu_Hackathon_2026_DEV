const API_BASE_URL = "http://localhost:8080/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof payload === "object" && payload && "message" in payload
        ? payload.message
        : `HTTP ${response.status}`;
    throw new Error(message);
  }

  return payload;
}

export const authService = {
  login(credentials) {
    return request("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
  },
};

export const sitesService = {
  create(sitePayload) {
    return request("/sites", {
      method: "POST",
      body: JSON.stringify(sitePayload),
    });
  },

  list() {
    return request("/sites");
  },
};
