const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export async function apiFetch(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    credentials: "include",
  });

  if (
    response.status === 401 &&
    endpoint !== "/auth/login" &&
    window.location.pathname !== "/login"
  ) {
    window.location.replace("/login");
  }

  if (!response.ok) {
    const data = await response.json();
    console.log("Backend error:", data);

    throw new Error(data.detail || data.error || `API error: ${response.status}`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}
