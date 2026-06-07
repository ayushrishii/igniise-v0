"use client";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

interface RequestOpts {
  method?: string;
  body?: unknown;
}

async function request<T = unknown>(path: string, opts: RequestOpts = {}): Promise<T> {
  // Auth is carried by an httpOnly cookie (set by the backend on login).
  // credentials:"include" ensures it travels on same-origin /api/* calls.
  const res = await fetch(`/api${path}`, {
    method: opts.method ?? "GET",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    // Some endpoints (e.g. logout) may return an empty body — not an error.
  }
  if (!res.ok) {
    const detail =
      data && typeof data === "object" && "detail" in data
        ? String((data as { detail: unknown }).detail)
        : `Error ${res.status}`;
    throw new ApiError(res.status, detail);
  }
  return data as T;
}

export interface AdminUser {
  email: string;
  name: string;
  role: string;
}

export interface Instrument {
  id: string;
  symbol: string;
  label: string;
  group: string;
  desc: string;
  fmt: string;
  baseline: number;
  enabled: boolean;
  order: number;
}

export interface IntelItem {
  id: string;
  slug: string;
  type: string;
  title: string;
  excerpt: string;
  readTime: number;
  image?: { src: string; alt: string } | null;
  status: string;
  publishedAt?: string | null;
  updatedAt?: string | null;
  body?: string;
}

export interface Subscriber {
  email: string;
  source: string;
  createdAt: string;
}

export interface ContactMsg {
  name: string;
  email: string;
  organisation: string;
  message: string;
  createdAt: string;
}

export const api = {
  login: (email: string, password: string) =>
    request<{ token: string; user: AdminUser }>("/auth/login", {
      method: "POST",
      body: { email, password },
    }),
  logout: () => request("/auth/logout", { method: "POST" }),
  me: () => request<AdminUser>("/auth/me"),

  instruments: () => request<Instrument[]>("/admin/instruments"),
  createInstrument: (b: Partial<Instrument>) =>
    request<Instrument>("/admin/instruments", { method: "POST", body: b }),
  updateInstrument: (id: string, b: Partial<Instrument>) =>
    request<Instrument>(`/admin/instruments/${id}`, { method: "PUT", body: b }),
  patchInstrument: (id: string, b: Partial<Instrument>) =>
    request<Instrument>(`/admin/instruments/${id}`, { method: "PATCH", body: b }),
  deleteInstrument: (id: string) =>
    request(`/admin/instruments/${id}`, { method: "DELETE" }),
  reorderInstruments: (ids: string[]) =>
    request("/admin/instruments/reorder", { method: "POST", body: { ids } }),

  intelList: () => request<IntelItem[]>("/admin/intelligence"),
  intelGet: (id: string) => request<IntelItem>(`/admin/intelligence/${id}`),
  intelCreate: (b: Partial<IntelItem>) =>
    request<IntelItem>("/admin/intelligence", { method: "POST", body: b }),
  intelUpdate: (id: string, b: Partial<IntelItem>) =>
    request<IntelItem>(`/admin/intelligence/${id}`, { method: "PUT", body: b }),
  intelPublish: (id: string) =>
    request<IntelItem>(`/admin/intelligence/${id}/publish`, { method: "POST" }),
  intelDelete: (id: string) =>
    request(`/admin/intelligence/${id}`, { method: "DELETE" }),
  intelDraft: (b: { brief: string; type: string; title?: string }) =>
    request<{ title: string; excerpt: string; readTime: number; body: string }>(
      "/admin/intelligence/draft",
      { method: "POST", body: b }
    ),

  uploadImage: async (file: File): Promise<{ url: string }> => {
    // Multipart — let the browser set the Content-Type boundary (do not force JSON).
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", {
      method: "POST",
      credentials: "include",
      body: fd,
    });
    let data: unknown = null;
    try {
      data = await res.json();
    } catch {
      /* ignore */
    }
    if (!res.ok) {
      const detail =
        data && typeof data === "object" && "detail" in data
          ? String((data as { detail: unknown }).detail)
          : `Error ${res.status}`;
      throw new ApiError(res.status, detail);
    }
    return data as { url: string };
  },

  subscribers: () => request<Subscriber[]>("/admin/subscribers"),
  contacts: () => request<ContactMsg[]>("/admin/contacts"),
};
