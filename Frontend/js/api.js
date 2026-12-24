import { API_URL } from "./config.js";

let token = null;
export let user = null;

const notifySessionChange = () => {
  window.dispatchEvent(new CustomEvent("session:change", { detail: { user } }));
};

export const setSession = (data) => {
  token = data.token;
  user = data.user ?? user;
  notifySessionChange();
};

export const clearSession = () => {
  token = null;
  user = null;
  notifySessionChange();
};

const send = (path, { method = "GET", body } = {}) => {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  const isForm = body instanceof FormData;
  if (body && !isForm) headers["Content-Type"] = "application/json";

  return fetch(`${API_URL}${path}`, {
    method,
    headers,
    credentials: "include",
    body: body && !isForm ? JSON.stringify(body) : body,
  });
};

async function requestSession() {
  const res = await send("/auth/refresh", {
    method: "POST",
  });

  if (res.status === 401) {
    clearSession();
    return null;
  }

  if (!res.ok) {
    console.error("Refresh failed:", res.status);
    return null;
  }

  const data = await res.json();
  setSession(data);
  return data;
}

//Each refresh token works once, only one refresh runs at a time
// refreshing covers this page and browser lock covers other tabs
let refreshing = null;

const refresh = () => {
  if (!navigator.locks?.request) return requestSession();
  refreshing ??= navigator.locks
    .request("refresh", requestSession)
    .catch(() => null)
    .finally(() => (refreshing = null));
  return refreshing;
};

export const ready = refresh();

export async function api(path, options) {
  let res = await send(path, options);

  let refreshed;
  if (res.status === 401 && token && path !== "/auth/login") {
    refreshed = await refresh();
  }

  if (refreshed) {
    res = await send(path, options);
  }

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const error = new Error(data.message || "Something went wrong");
    throw error;
  }

  return data;
}
