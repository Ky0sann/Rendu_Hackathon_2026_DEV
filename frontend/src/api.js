const API_URL = "http://localhost:8080";

async function request(path, options = {}) {
    const token = localStorage.getItem("token");
    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...(options.headers || {}),
        },
    });

    if (!response.ok) {
        let message;
        try {
            const err = await response.json();
            message = err.message || `HTTP ${response.status}`;
        } catch {
            message = `HTTP ${response.status}`;
        }
        throw new Error(message);
    }

    return response.json();
}

export async function login(email, password) {
    const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Login failed");
    }

    return response.json();
}

export async function signup(email, password) {
    const response = await fetch(`${API_URL}/auth/signup`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Signup failed");
    }

    return response.json();
}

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

    getById(id) {
        return request(`/sites/${id}`);
    },

    update(id, sitePayload) {
        return request(`/sites/${id}`, {
            method: "PUT",
            body: JSON.stringify(sitePayload),
        });
    },
};

export const materialsService = {
    list() {
        return request("/materials");
    },
};

export const historyService = {
    listForSite(siteId) {
        return request(`/sites/${siteId}/history`);
    },
};