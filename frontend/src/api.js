/**
 * api.js — NOC-IMS API Client
 * All communication with the Flask backend lives here.
 * Base URL auto-detects: same host in production, localhost:5000 in dev.
 */

const BASE = import.meta.env.VITE_API_URL || "http://192.168.200.55:5000";

// ── Token helpers ─────────────────────────────────────────────────────────────
export const getToken  = ()        => localStorage.getItem("noc_token");
export const setToken  = (t)       => localStorage.setItem("noc_token", t);
export const clearToken = ()       => localStorage.removeItem("noc_token");

// ── Core fetch wrapper ────────────────────────────────────────────────────────
async function req(method, path, body = null, auth = true) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const token = getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : null,
  });

  // Token expired → force logout
  if (res.status === 401) {
    clearToken();
    window.location.reload();
    return;
  }

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authAPI = {
  login:   (phone, password) => req("POST", "/api/auth/login",   { phone, password }, false),
  me:      ()                => req("GET",  "/api/auth/me"),
  refresh: ()                => req("POST", "/api/auth/refresh"),
};

// ── Items ─────────────────────────────────────────────────────────────────────
export const itemsAPI = {
  list:    ()           => req("GET",    "/api/items/"),
  create:  (data)       => req("POST",   "/api/items/",          data),
  update:  (id, data)   => req("PUT",    `/api/items/${id}`,     data),
  delete:  (id)         => req("DELETE", `/api/items/${id}`),
};

// ── Logs ──────────────────────────────────────────────────────────────────────
export const logsAPI = {
  list:       (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return req("GET", `/api/logs/${qs ? "?" + qs : ""}`);
  },
  create:     (data)        => req("POST", "/api/logs/",  data),
  forItem:    (itemId)      => req("GET",  `/api/logs/item/${itemId}`),
};

// ── Users ─────────────────────────────────────────────────────────────────────
export const usersAPI = {
  list:          ()           => req("GET",  "/api/users/"),
  create:        (data)       => req("POST", "/api/users/",              data),
  update:        (id, data)   => req("PUT",  `/api/users/${id}`,         data),
  resetPassword: (id, pass)   => req("PUT",  `/api/users/${id}/password`, { password: pass }),
  delete:        (id)         => req("DELETE",`/api/users/${id}`),
};
