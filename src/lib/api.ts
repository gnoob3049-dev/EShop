import type { AuthResponse, Order, Product, User } from "./types";

const API_BASE = "/api";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("shopeasy_token");
}

export function setToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) localStorage.setItem("shopeasy_token", token);
  else localStorage.removeItem("shopeasy_token");
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

/* ---------------- Auth ---------------- */
export const api = {
  register: (name: string, email: string, password: string) =>
    request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),

  login: (email: string, password: string) =>
    request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  /* ---------------- Products ---------------- */
  getProducts: () => request<Product[]>("/products"),

  getProduct: (id: string) => request<Product>(`/products/${id}`),

  createProduct: (data: Omit<Product, "id" | "createdAt">) =>
    request<Product>("/products", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateProduct: (id: string, data: Partial<Omit<Product, "id" | "createdAt">>) =>
    request<Product>(`/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  deleteProduct: (id: string) =>
    request<{ success: boolean }>(`/products/${id}`, { method: "DELETE" }),

  /* ---------------- Orders ---------------- */
  placeOrder: (data: {
    items: { productId: string; name: string; price: number; quantity: number }[];
    address: string;
    phone: string;
    customerName: string;
  }) =>
    request<Order>("/orders", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  getMyOrders: () => request<Order[]>("/orders/my"),

  /* ---------------- Seed ---------------- */
  seed: () =>
    request<{ message: string; admin: { email: string; password: string }; counts: { products: number; users: number } }>("/seed", {
      method: "POST",
    }),
};

export function getStoredUser(): User | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("shopeasy_user");
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function setStoredUser(user: User | null) {
  if (typeof window === "undefined") return;
  if (user) localStorage.setItem("shopeasy_user", JSON.stringify(user));
  else localStorage.removeItem("shopeasy_user");
}
