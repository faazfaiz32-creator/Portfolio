async function request(url, options = {}) {
  const res = await fetch(url, {
    credentials: "include",
    headers: {
      ...(options.body && !(options.body instanceof FormData)
        ? { "Content-Type": "application/json" }
        : {}),
      ...(options.headers || {}),
    },
    ...options,
  });

  const contentType = res.headers.get("content-type") || "";
  const data = contentType.includes("application/json") ? await res.json() : null;

  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const adminApi = {
  getSession: () => request("/api/auth/session", { cache: "no-store" }),
  login: (email, password) =>
    request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  logout: () => request("/api/auth/logout", { method: "POST" }),

  getContent: () => request("/api/admin/content", { cache: "no-store" }),
  publishAll: () => request("/api/admin/publish-all", { method: "POST" }),

  saveSingleton: (key, data, publish = false) =>
    request(`/api/admin/singleton/${key}`, {
      method: "PUT",
      body: JSON.stringify({ data, publish }),
    }),
  publishSingleton: (key) =>
    request(`/api/admin/singleton/${key}/publish`, { method: "POST" }),
  discardSingleton: (key) =>
    request(`/api/admin/singleton/${key}/discard`, { method: "POST" }),

  createItem: (section, data, publish = false) =>
    request(`/api/admin/items/${section}`, {
      method: "POST",
      body: JSON.stringify({ data, publish }),
    }),
  updateItem: (id, data, publish = false) =>
    request(`/api/admin/items/${id}`, {
      method: "PUT",
      body: JSON.stringify({ data, publish }),
    }),
  publishItem: (id) =>
    request(`/api/admin/items/${id}/publish`, { method: "POST" }),
  unpublishItem: (id) =>
    request(`/api/admin/items/${id}/unpublish`, { method: "POST" }),
  discardItem: (id) =>
    request(`/api/admin/items/${id}/discard`, { method: "POST" }),
  deleteItem: (id) =>
    request(`/api/admin/items/${id}`, { method: "DELETE" }),
  reorderItems: (section, orderedIds) =>
    request(`/api/admin/reorder/${section}`, {
      method: "POST",
      body: JSON.stringify({ orderedIds }),
    }),

  getResumePreview: (mode = "draft") =>
    request(`/api/admin/resume/preview?mode=${mode}`, { cache: "no-store" }),

  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append("image", file);
    return request("/api/admin/upload", {
      method: "POST",
      body: formData,
    });
  },
};
