import { api, qs } from './api';
import type {
  AdminReviewQueue,
  AssistantReply,
  AuthResult,
  AuthUser,
  Cart,
  Category,
  CheckoutResult,
  Condition,
  Order,
  ProductCard,
  ProductDetail,
  ProductFilters,
  ProductListResponse,
  SellerOrderItem,
  SellerProfile,
} from './types';

/* ----------------------------------- auth ---------------------------------- */
export const authApi = {
  register: (email: string, password: string) =>
    api<AuthResult>('/auth/register', { method: 'POST', body: JSON.stringify({ email, password }), auth: false }),
  login: (email: string, password: string) =>
    api<AuthResult>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }), auth: false }),
  refresh: (refreshToken: string) =>
    api<AuthResult>('/auth/refresh', { method: 'POST', body: JSON.stringify({ refreshToken }), auth: false }),
  me: () => api<{ sub: string; email: string; role: AuthUser['role'] }>('/auth/me'),
};

/* --------------------------------- products -------------------------------- */
export const productsApi = {
  list: (filters: ProductFilters = {}, init?: RequestInit) =>
    api<ProductListResponse>(`/products${qs({ ...filters })}`, { ...init, auth: false }),
  detail: (id: string, init?: RequestInit) =>
    api<ProductDetail>(`/products/${id}`, { ...init, auth: false }),
  create: (dto: CreateProductInput) =>
    api<{ id: string; status: string }>('/products', { method: 'POST', body: JSON.stringify(dto) }),
  update: (id: string, dto: Partial<CreateProductInput>) =>
    api<{ id: string; status: string }>(`/products/${id}`, { method: 'PATCH', body: JSON.stringify(dto) }),
  remove: (id: string) => api<void>(`/products/${id}`, { method: 'DELETE' }),
  mine: () => api<ProductCard[]>('/seller/products'),
};

export interface CreateProductInput {
  title: string;
  description?: string;
  priceCents: number;
  currency?: string;
  condition: Condition;
  stock: number;
  categoryId?: string;
  imageUrls?: string[];
}

/* -------------------------------- categories ------------------------------- */
export const categoriesApi = {
  list: (init?: RequestInit) => api<Category[]>('/categories', { ...init, auth: false }),
};

/* --------------------------------- search ---------------------------------- */
export const searchApi = {
  ai: (query: string, filters: Omit<ProductFilters, 'q' | 'sort' | 'page' | 'pageSize'> = {}) =>
    api<ProductListResponse>('/search/ai', {
      method: 'POST',
      body: JSON.stringify({ query, ...filters }),
      auth: false,
    }),
  recommendations: (init?: RequestInit) =>
    api<ProductCard[]>('/recommendations', { ...init, auth: false }),
  track: (type: 'VIEW' | 'SEARCH' | 'ADD_CART', payload: { productId?: string; query?: string } = {}) =>
    api<void>('/events', { method: 'POST', body: JSON.stringify({ type, ...payload }) }).catch(() => undefined),
};

/* ----------------------------------- cart ---------------------------------- */
export const cartApi = {
  get: () => api<Cart>('/cart'),
  add: (productId: string, quantity = 1) =>
    api<Cart>('/cart/items', { method: 'POST', body: JSON.stringify({ productId, quantity }) }),
  update: (itemId: string, quantity: number) =>
    api<Cart>(`/cart/items/${itemId}`, { method: 'PATCH', body: JSON.stringify({ quantity }) }),
  remove: (itemId: string) => api<Cart>(`/cart/items/${itemId}`, { method: 'DELETE' }),
};

/* ---------------------------------- orders --------------------------------- */
export const ordersApi = {
  checkout: () => {
    const key = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : String(Date.now());
    return api<CheckoutResult>('/checkout', { method: 'POST', headers: { 'idempotency-key': key } });
  },
  confirmDev: (orderId: string) =>
    api<{ orderId: string; status: string }>(`/orders/${orderId}/confirm-dev`, { method: 'POST' }),
  mine: () => api<Order[]>('/orders'),
  sellerItems: () => api<SellerOrderItem[]>('/seller/orders'),
  ship: (itemId: string) => api<unknown>(`/seller/orders/${itemId}`, { method: 'PATCH' }),
};

/* --------------------------------- sellers --------------------------------- */
export const sellersApi = {
  apply: (businessName: string) =>
    api<unknown>('/sellers/apply', { method: 'POST', body: JSON.stringify({ businessName }) }),
  verifyPhone: (otp: string) =>
    api<unknown>('/sellers/verify-phone', { method: 'POST', body: JSON.stringify({ otp }) }),
  me: () => api<SellerProfile>('/sellers/me'),
  publicProfile: (id: string, init?: RequestInit) =>
    api<SellerProfile>(`/sellers/${id}`, { ...init, auth: false }),
};

/* ---------------------------------- reports -------------------------------- */
export const reportsApi = {
  create: (reason: string, target: { productId?: string; sellerId?: string }) =>
    api<unknown>('/reports', { method: 'POST', body: JSON.stringify({ reason, ...target }) }),
};

/* ----------------------------------- admin --------------------------------- */
export const adminApi = {
  reviewQueue: () => api<AdminReviewQueue>('/admin/review-queue'),
  reviewProduct: (id: string, action: 'APPROVE' | 'REJECT') =>
    api<unknown>(`/admin/products/${id}`, { method: 'PATCH', body: JSON.stringify({ action }) }),
  sellerAction: (id: string, action: 'SUSPEND' | 'REINSTATE') =>
    api<unknown>(`/admin/sellers/${id}`, { method: 'PATCH', body: JSON.stringify({ action }) }),
  dismissReport: (id: string) => api<unknown>(`/admin/reports/${id}/dismiss`, { method: 'PATCH' }),
  actionReport: (id: string) => api<unknown>(`/admin/reports/${id}/action`, { method: 'PATCH' }),
};

/* --------------------------------- assistant ------------------------------- */
export const assistantApi = {
  chat: (message: string) =>
    api<AssistantReply>('/assistant/chat', { method: 'POST', body: JSON.stringify({ message }), auth: false }),
  listingDraft: (hint: string, imageUrl?: string) =>
    api<{ title: string; description: string; suggestedPriceCents?: number }>('/ai/listing-draft', {
      method: 'POST',
      body: JSON.stringify({ hint, imageUrl }),
    }),
};
