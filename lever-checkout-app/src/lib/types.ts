/* ─────────────────────────────────────────────
   Lever Checkout — Centralized Type Definitions
   ───────────────────────────────────────────── */

/* ── Enums ── */
export type CheckoutStatus = "pending" | "processing" | "completed" | "expired" | "abandoned";
export type PaymentMethod = "credit_card" | "pix" | "boleto";
export type PaymentStatus = "pending" | "processing" | "approved" | "declined" | "refunded" | "cancelled";
export type WebhookSource = "cartpanda" | "stripe" | "hyperswitch" | "manual";

/* ── Customer ── */
export interface Address {
    cep: string;
    street: string;
    number: string;
    complement?: string;
    neighborhood: string;
    city: string;
    state: string;
    country: string;
}

export interface Customer {
    id?: string;
    email: string;
    name: string;
    phone: string;
    cpf_cnpj: string;
    address?: Address;
    created_at?: string;
    updated_at?: string;
}

/* ── Products ── */
export interface Product {
    id: string;
    name: string;
    description?: string;
    sku: string;
    price: number;
    original_price?: number;
    image_url?: string;
    stock: number;
    active: boolean;
    created_at?: string;
}

/* ── Order Bump ── */
export interface OrderBumpConfig {
    id: string;
    product_id: string;
    product: Product;
    discount_price: number;
    headline: string;
    description: string;
    badge_text?: string;
    active: boolean;
}

/* ── Checkout Session ── */
export interface CheckoutSession {
    id: string;
    status: CheckoutStatus;
    customer_id?: string;
    customer?: Customer;

    // Cart data
    items: CheckoutItem[];
    order_bumps: OrderBumpConfig[];

    // Pricing
    subtotal: number;
    discount: number;
    shipping_cost: number;
    total: number;

    // Payment
    payment_method?: PaymentMethod;
    coupon_code?: string;

    // Shipping
    shipping_address?: Address;
    shipping_method?: string;

    // Metadata
    source?: WebhookSource;
    source_order_id?: string;
    utm_source?: string;
    utm_medium?: string;
    utm_campaign?: string;
    ip_address?: string;
    user_agent?: string;

    // Timestamps
    expires_at: string;
    created_at: string;
    updated_at: string;
}

export interface CheckoutItem {
    product_id: string;
    product: Product;
    quantity: number;
    unit_price: number;
    total_price: number;
}

/* ── Orders ── */
export interface Order {
    id: string;
    session_id: string;
    customer_id: string;
    status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
    payment_method: PaymentMethod;
    subtotal: number;
    discount: number;
    shipping_cost: number;
    total: number;
    notes?: string;
    created_at: string;
    updated_at: string;
}

export interface OrderItem {
    id: string;
    order_id: string;
    product_id: string;
    quantity: number;
    unit_price: number;
    total_price: number;
    is_bump: boolean;
}

/* ── Payments ── */
export interface Payment {
    id: string;
    order_id: string;
    gateway: "stripe" | "hyperswitch" | "manual";
    gateway_payment_id?: string;
    method: PaymentMethod;
    status: PaymentStatus;
    amount: number;
    currency: string;
    installments?: number;
    pix_qr_code?: string;
    pix_expiration?: string;
    paid_at?: string;
    metadata?: Record<string, unknown>;
    created_at: string;
    updated_at: string;
}

/* ── Webhook Events ── */
export interface WebhookEvent {
    id: string;
    source: WebhookSource;
    event_type: string;
    payload: Record<string, unknown>;
    signature?: string;
    processed: boolean;
    error_message?: string;
    processed_at?: string;
    created_at: string;
}

/* ── API Request/Response ── */
export interface CreateSessionRequest {
    items: {
        product_id: string;
        quantity: number;
    }[];
    customer?: Partial<Customer>;
    source?: WebhookSource;
    source_order_id?: string;
    utm_source?: string;
    utm_medium?: string;
    utm_campaign?: string;
}

export interface UpdateSessionRequest {
    customer?: Partial<Customer>;
    shipping_address?: Address;
    shipping_method?: string;
    payment_method?: PaymentMethod;
    coupon_code?: string;
    bump_accepted?: boolean;
}

export interface ApiResponse<T = unknown> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}
