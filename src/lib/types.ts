/** Shared API types — mirror the Bazario backend contracts exactly. */

export type Role = 'BUYER' | 'SELLER' | 'ADMIN';
export type Condition = 'NEW' | 'USED';
export type ProductStatus =
  | 'DRAFT'
  | 'PENDING_REVIEW'
  | 'ACTIVE'
  | 'SOLD_OUT'
  | 'DISABLED';
export type OrderStatus =
  | 'PENDING'
  | 'PAID'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';

export interface AuthUser {
  id: string;
  email: string;
  role: Role;
}

export interface Tokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResult {
  user: AuthUser;
  tokens: Tokens;
}

export interface SellerSummary {
  id: string;
  name: string;
  trustScore: number;
}

export interface ProductCard {
  id: string;
  title: string;
  priceCents: number;
  currency: string;
  condition: Condition;
  stock: number;
  status: ProductStatus;
  isFirstParty: boolean;
  image: string | null;
  seller: SellerSummary;
}

export interface ProductListResponse {
  items: ProductCard[];
  page: number;
  pageSize: number;
  total: number;
}

export interface ProductDetail {
  id: string;
  title: string;
  description: string | null;
  priceCents: number;
  currency: string;
  condition: Condition;
  stock: number;
  status: ProductStatus;
  isFirstParty: boolean;
  categoryId: string | null;
  images: string[];
  seller: SellerSummary & { phoneVerified: boolean };
  similar: ProductCard[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
}

export interface CartItem {
  itemId: string;
  productId: string;
  title: string;
  priceCents: number;
  currency: string;
  quantity: number;
  stock: number;
  purchasable: boolean;
  image: string | null;
  seller: { id: string; name: string };
  lineTotalCents: number;
}

export interface Cart {
  cartId: string;
  items: CartItem[];
  itemCount: number;
  subtotalCents: number;
}

export interface CheckoutResult {
  orderId: string;
  mode: 'dev' | 'stripe';
  checkoutUrl: string | null;
  totalCents: number;
}

export interface OrderLine {
  orderId: string;
  productId: string;
  title: string;
  unitPriceCents: number;
  quantity: number;
  fulfilment: string;
}

export interface Order {
  id: string;
  status: OrderStatus;
  totalCents: number;
  createdAt: string;
  items: OrderLine[];
}

export type Fulfilment = 'PENDING' | 'SHIPPED' | 'DELIVERED';

export interface SellerOrderItem {
  itemId: string;
  orderId: string;
  productId: string;
  title: string;
  unitPriceCents: number;
  quantity: number;
  fulfilment: Fulfilment;
  orderStatus: OrderStatus;
  createdAt: string;
}

export interface SellerProfile {
  id: string;
  businessName: string;
  trustScore: number;
  verified: { email: boolean; phone: boolean };
  kycStatus: string;
  status: string;
  memberSince: string;
}

export interface AdminPendingProduct {
  id: string;
  title: string;
  priceCents: number;
  riskScore: number;
  sellerId: string;
  sellerName: string;
  createdAt: string;
}

export interface AdminReport {
  id: string;
  reason: string;
  productId?: string | null;
  sellerId?: string | null;
  status?: string;
  createdAt: string;
}

export interface AdminReviewQueue {
  pendingProducts: AdminPendingProduct[];
  openReports: AdminReport[];
}

export interface AssistantReply {
  reply: string;
  products?: ProductCard[];
}

export interface ProductFilters {
  q?: string;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  condition?: Condition;
  minTrust?: number;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'relevance';
  page?: number;
  pageSize?: number;
}
