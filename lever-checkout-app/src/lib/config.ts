/* ─────────────────────────────────────────────
   Lever Checkout — Environment Configuration
   ───────────────────────────────────────────── */

function getEnv(key: string, fallback?: string): string {
    const value = process.env[key] ?? fallback;
    if (!value) {
        throw new Error(`[Config] Missing required env var: ${key}`);
    }
    return value;
}

function getEnvOptional(key: string): string | undefined {
    return process.env[key] || undefined;
}

export const config = {
    /* ── Supabase ── */
    supabase: {
        url: getEnv("NEXT_PUBLIC_SUPABASE_URL", "https://your-project.supabase.co"),
        anonKey: getEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "your-anon-key"),
        serviceRoleKey: getEnvOptional("SUPABASE_SERVICE_ROLE_KEY"),
    },

    /* ── CartPanda Webhook ── */
    cartpanda: {
        webhookSecret: getEnvOptional("CARTPANDA_WEBHOOK_SECRET"),
    },

    /* ── Payment Gateway ── */
    payment: {
        gateway: getEnv("PAYMENT_GATEWAY", "stripe") as "stripe" | "hyperswitch",
        stripeSecretKey: getEnvOptional("STRIPE_SECRET_KEY"),
        stripeWebhookSecret: getEnvOptional("STRIPE_WEBHOOK_SECRET"),
        hyperswitchApiKey: getEnvOptional("HYPERSWITCH_API_KEY"),
        hyperswitchWebhookSecret: getEnvOptional("HYPERSWITCH_WEBHOOK_SECRET"),
    },

    /* ── App ── */
    app: {
        baseUrl: getEnv("NEXT_PUBLIC_APP_URL", "http://localhost:3000"),
        sessionTtlMinutes: parseInt(getEnv("SESSION_TTL_MINUTES", "30"), 10),
        environment: getEnv("NODE_ENV", "development"),
    },
} as const;

export type Config = typeof config;
