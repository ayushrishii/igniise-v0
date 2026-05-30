"use client";

const TOKEN_KEY = "igniise_admin_token";

export const tokenStore = {
  get(): string | null {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(TOKEN_KEY);
  },
  set(t: string) {
    window.localStorage.setItem(TOKEN_KEY, t);
  },
  clear() {
    window.localStorage.removeItem(TOKEN_KEY);
  },
};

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
  const token = tokenStore.get();
  const res = await fetch(`/api${path}`, {
    method: opts.method ?? "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    /* no body */
  }
  if (!res.ok) {
    if (res.status === 401) tokenStore.clear();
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

export const api = {
  login: (email: string, password: string) =>
    request<{ token: string; user: AdminUser }>("/auth/login", {
      method: "POST",
      body: { email, password },
    }),
  me: () => request<AdminUser>("/auth/me"),

  instruments: () => request<Instrument[]>("/admin/instruments"),
  createInstrument: (b: Partial<Instrument>) =>
    request<Instrument>("/admin/instruments", { method: "POST", body: b }),
  updateInstrument: (id: string, b: Partial<Instrument>) =>
    request<Instrument>(`/admin/instruments/${id}`, { method: "PUT", body: b }),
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
};
