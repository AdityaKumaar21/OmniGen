const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_address: string;
  total: number;
  status: string;
  payment_id: string | null;
  created_at: string;
}

export interface RazorpayOrderResponse {
  razorpay_order_id: string;
  amount: number;
  currency: string;
  key_id: string;
}

export interface OrderItemDetail {
  id: string;
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
}

export interface OrderWithItems extends Order {
  items: OrderItemDetail[];
}

export interface CreateOrderPayload {
  customer_name: string;
  customer_email: string;
  customer_address: string;
  items: { product_id: string; quantity: number }[];
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || "Request failed");
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

function authHeaders(token: string) {
  return { Authorization: `Bearer ${token}` };
}

// Public
export const api = {
  getProducts: (params?: { category?: string; search?: string }) => {
    const qs = new URLSearchParams();
    if (params?.category) qs.set("category", params.category);
    if (params?.search) qs.set("search", params.search);
    return request<Product[]>(`/api/products?${qs}`);
  },
  getProduct: (id: string) => request<Product>(`/api/products/${id}`),
  getCategories: () => request<string[]>("/api/products/categories"),
  createOrder: (payload: CreateOrderPayload & { payment_id?: string }) =>
    request<OrderWithItems>("/api/orders", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  createRazorpayOrder: (payload: {
    amount: number;
    currency: string;
    customer_name: string;
    customer_email: string;
  }) =>
    request<RazorpayOrderResponse>("/api/payments/create-order", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  verifyPayment: (payload: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) =>
    request<{ verified: boolean }>("/api/payments/verify", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

// User auth
export const userApi = {
  register: (name: string, email: string, password: string) =>
    request<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),
  login: (email: string, password: string) =>
    request<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  me: (token: string) =>
    request<AuthUser>("/api/auth/me", { headers: authHeaders(token) }),
};

// Admin
export const adminApi = {
  login: (email: string, password: string) =>
    request<{ token: string; email: string }>("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  getProducts: (token: string) =>
    request<Product[]>("/api/products", { headers: authHeaders(token) }),
  createProduct: (token: string, data: Omit<Product, "id" | "created_at" | "updated_at">) =>
    request<Product>("/api/admin/products", {
      method: "POST",
      headers: authHeaders(token),
      body: JSON.stringify(data),
    }),
  updateProduct: (token: string, id: string, data: Partial<Product>) =>
    request<Product>(`/api/admin/products/${id}`, {
      method: "PUT",
      headers: authHeaders(token),
      body: JSON.stringify(data),
    }),
  deleteProduct: (token: string, id: string) =>
    request<void>(`/api/admin/products/${id}`, {
      method: "DELETE",
      headers: authHeaders(token),
    }),
  uploadImage: async (token: string, file: File): Promise<string> => {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch(`${BASE_URL}/api/admin/upload`, {
      method: "POST",
      headers: authHeaders(token),
      body: form,
    });
    if (!res.ok) throw new Error("Upload failed");
    const data = await res.json();
    return data.url;
  },
  getOrders: (token: string) =>
    request<Order[]>("/api/admin/orders", { headers: authHeaders(token) }),
  getOrder: (token: string, id: string) =>
    request<OrderWithItems>(`/api/admin/orders/${id}`, { headers: authHeaders(token) }),
  updateOrderStatus: (token: string, id: string, status: string) =>
    request<Order>(`/api/admin/orders/${id}/status`, {
      method: "PUT",
      headers: authHeaders(token),
      body: JSON.stringify({ status }),
    }),
};
