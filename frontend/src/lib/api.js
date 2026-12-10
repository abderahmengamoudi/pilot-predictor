import { API_URL } from "./constants";

async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API error (${res.status}): ${text}`);
  }
  return res.json();
}

export const api = {
  health: () => apiFetch("/health"),
  predict: (data) => apiFetch("/predict", { method: "POST", body: JSON.stringify(data) }),
  cohort: () => apiFetch("/cohort"),
  modelInfo: () => apiFetch("/model-info"),
};