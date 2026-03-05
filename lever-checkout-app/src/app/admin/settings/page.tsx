"use client";

import { useState, useEffect } from "react";
import {
    Save, Key, CreditCard, Webhook, Loader2, CheckCircle2,
    Store, ShoppingCart, AlertCircle, Eye, EyeOff, Link2,
} from "lucide-react";
import { getAuthClient } from "@/lib/auth";

type IntegrationData = {
    shopify_store_url: string;
    shopify_access_token: string;
    cartpanda_public_key: string;
    cartpanda_secret_key: string;
    stripe_secret_key: string;
    stripe_webhook_secret: string;
    preferred_gateway: string;
};

export default function SettingsPage() {
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Store settings
    const [storeName, setStoreName] = useState("Lever Checkout");
    const [primaryColor, setPrimaryColor] = useState("#D9383A");
    const [pixEnabled, setPixEnabled] = useState(true);
    const [boletoEnabled, setBoletoEnabled] = useState(true);
    const [cardEnabled, setCardEnabled] = useState(true);

    // Integration credentials
    const [shopifyUrl, setShopifyUrl] = useState("");
    const [shopifyToken, setShopifyToken] = useState("");
    const [cartpandaPublicKey, setCartpandaPublicKey] = useState("");
    const [cartpandaSecretKey, setCartpandaSecretKey] = useState("");

    // Stripe credentials
    const [stripeSecretKey, setStripeSecretKey] = useState("");
    const [stripeWebhookSecret, setStripeWebhookSecret] = useState("");
    const [preferredGateway, setPreferredGateway] = useState("cartpanda");

    // Visibility toggles
    const [showShopifyToken, setShowShopifyToken] = useState(false);
    const [showCartpandaSecret, setShowCartpandaSecret] = useState(false);
    const [showStripeKey, setShowStripeKey] = useState(false);

    // Connection status
    const [shopifyConnected, setShopifyConnected] = useState(false);
    const [cartpandaConnected, setCartpandaConnected] = useState(false);
    const [stripeConnected, setStripeConnected] = useState(false);

    // Get access token helper
    const getToken = async (): Promise<string | null> => {
        const supabase = getAuthClient();
        const { data } = await supabase.auth.getSession();
        return data.session?.access_token ?? null;
    };

    // Load saved integrations on mount
    useEffect(() => {
        (async () => {
            try {
                const token = await getToken();
                if (!token) return;

                const res = await fetch("/api/integrations", {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const json = await res.json();
                if (json.data) {
                    const d = json.data as IntegrationData;
                    setShopifyUrl(d.shopify_store_url || "");
                    setShopifyToken(d.shopify_access_token || "");
                    setCartpandaPublicKey(d.cartpanda_public_key || "");
                    setCartpandaSecretKey(d.cartpanda_secret_key || "");
                    setStripeSecretKey(d.stripe_secret_key || "");
                    setStripeWebhookSecret(d.stripe_webhook_secret || "");
                    setPreferredGateway(d.preferred_gateway || "cartpanda");
                    setShopifyConnected(!!(d.shopify_store_url && d.shopify_access_token));
                    setCartpandaConnected(!!(d.cartpanda_public_key && d.cartpanda_secret_key));
                    setStripeConnected(!!d.stripe_secret_key);
                }
            } catch {
                /* first load, no data yet */
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const handleSave = async () => {
        setSaving(true);
        setError("");
        try {
            const token = await getToken();
            if (!token) throw new Error("Sessão expirada. Faça login novamente.");

            const res = await fetch("/api/integrations", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    shopify_store_url: shopifyUrl,
                    shopify_access_token: shopifyToken,
                    cartpanda_public_key: cartpandaPublicKey,
                    cartpanda_secret_key: cartpandaSecretKey,
                    stripe_secret_key: stripeSecretKey,
                    stripe_webhook_secret: stripeWebhookSecret,
                    preferred_gateway: preferredGateway,
                }),
            });
            const json = await res.json();
            if (!res.ok) throw new Error(json.error || "Erro ao salvar");

            setShopifyConnected(!!(shopifyUrl && shopifyToken));
            setCartpandaConnected(!!(cartpandaPublicKey && cartpandaSecretKey));
            setStripeConnected(!!stripeSecretKey);
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20 text-gray-400">
                <Loader2 className="w-5 h-5 animate-spin mr-2" />
                <span className="text-sm">Carregando configurações...</span>
            </div>
        );
    }

    const inputClass = "w-full h-10 px-3 text-sm border border-gray-300 rounded-md outline-none focus:border-[#D9383A] focus:ring-2 focus:ring-[#D9383A]/10";
    const labelClass = "block text-[11px] font-semibold text-gray-500 uppercase mb-1";

    return (
        <>
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Configurações</h1>
                <button onClick={handleSave} disabled={saving}
                    className="flex items-center gap-2 px-4 py-2 bg-[#D9383A] hover:bg-[#c13234] disabled:bg-gray-300 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed">
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : saved ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                    {saving ? "Salvando..." : saved ? "Salvo!" : "Salvar Tudo"}
                </button>
            </div>

            {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-sm text-red-700">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
                </div>
            )}

            <div className="space-y-6">
                {/* ═══ SHOPIFY INTEGRATION ═══ */}
                <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                    <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Store className="w-4 h-4 text-green-600" />
                            <h2 className="text-[15px] font-bold text-gray-900">Shopify</h2>
                        </div>
                        {shopifyConnected && (
                            <span className="flex items-center gap-1 text-[11px] font-semibold text-green-600 bg-green-50 px-2.5 py-1 rounded-full">
                                <Link2 className="w-3 h-3" /> Conectado
                            </span>
                        )}
                    </div>
                    <div className="p-5 space-y-4">
                        <p className="text-xs text-gray-500">
                            Conecte a loja Shopify do seu cliente para receber os carrinhos e devolver os pedidos aprovados.
                        </p>
                        <div>
                            <label className={labelClass}>URL da Loja Shopify</label>
                            <input value={shopifyUrl} onChange={(e) => setShopifyUrl(e.target.value)}
                                placeholder="minha-loja.myshopify.com"
                                className={inputClass} />
                        </div>
                        <div>
                            <label className={labelClass}>Admin API Access Token</label>
                            <div className="relative">
                                <input type={showShopifyToken ? "text" : "password"}
                                    value={shopifyToken} onChange={(e) => setShopifyToken(e.target.value)}
                                    placeholder="shpat_..."
                                    className={`${inputClass} pr-10 font-mono`} />
                                <button type="button" onClick={() => setShowShopifyToken(!showShopifyToken)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer">
                                    {showShopifyToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                            <p className="text-[10px] text-gray-400 mt-1">
                                Gere um token em: Shopify Admin → Settings → Apps → Develop apps → Admin API access token
                            </p>
                        </div>
                    </div>
                </div>

                {/* ═══ CARTPANDA GATEWAY ═══ */}
                <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                    <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <ShoppingCart className="w-4 h-4 text-blue-600" />
                            <h2 className="text-[15px] font-bold text-gray-900">CartPanda Pay (Gateway)</h2>
                        </div>
                        {cartpandaConnected && (
                            <span className="flex items-center gap-1 text-[11px] font-semibold text-green-600 bg-green-50 px-2.5 py-1 rounded-full">
                                <Link2 className="w-3 h-3" /> Conectado
                            </span>
                        )}
                    </div>
                    <div className="p-5 space-y-4">
                        <p className="text-xs text-gray-500">
                            Configure o CartPanda Pay para processar os pagamentos dos seus clientes (Cartão, Pix, Boleto).
                        </p>
                        <div>
                            <label className={labelClass}>Public Key</label>
                            <input value={cartpandaPublicKey} onChange={(e) => setCartpandaPublicKey(e.target.value)}
                                placeholder="pk_live_..."
                                className={`${inputClass} font-mono`} />
                        </div>
                        <div>
                            <label className={labelClass}>Secret Key</label>
                            <div className="relative">
                                <input type={showCartpandaSecret ? "text" : "password"}
                                    value={cartpandaSecretKey} onChange={(e) => setCartpandaSecretKey(e.target.value)}
                                    placeholder="sk_live_..."
                                    className={`${inputClass} pr-10 font-mono`} />
                                <button type="button" onClick={() => setShowCartpandaSecret(!showCartpandaSecret)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer">
                                    {showCartpandaSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ═══ STRIPE GATEWAY ═══ */}
                <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                    <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <CreditCard className="w-4 h-4 text-indigo-600" />
                            <h2 className="text-[15px] font-bold text-gray-900">Stripe (Gateway Alternativo)</h2>
                        </div>
                        {stripeConnected && (
                            <span className="flex items-center gap-1 text-[11px] font-semibold text-green-600 bg-green-50 px-2.5 py-1 rounded-full">
                                <Link2 className="w-3 h-3" /> Conectado
                            </span>
                        )}
                    </div>
                    <div className="p-5 space-y-4">
                        <p className="text-xs text-gray-500">
                            Alternativa ao CartPanda Pay. Processa pagamentos via Stripe (Cartão, Pix via Stripe).
                        </p>
                        <div>
                            <label className={labelClass}>Secret Key</label>
                            <div className="relative">
                                <input type={showStripeKey ? "text" : "password"}
                                    value={stripeSecretKey} onChange={(e) => setStripeSecretKey(e.target.value)}
                                    placeholder="sk_live_..."
                                    className={`${inputClass} pr-10 font-mono`} />
                                <button type="button" onClick={() => setShowStripeKey(!showStripeKey)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer">
                                    {showStripeKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>
                        <div>
                            <label className={labelClass}>Webhook Secret</label>
                            <input type="password" value={stripeWebhookSecret} onChange={(e) => setStripeWebhookSecret(e.target.value)}
                                placeholder="whsec_..."
                                className={`${inputClass} font-mono`} />
                        </div>
                    </div>
                </div>

                {/* ═══ GATEWAY PREFERIDO ═══ */}
                <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                    <div className="px-5 py-4 border-b border-gray-100">
                        <h2 className="text-[15px] font-bold text-gray-900">Gateway Preferido</h2>
                    </div>
                    <div className="p-5">
                        <p className="text-xs text-gray-500 mb-3">
                            Escolha qual gateway processar os pagamentos quando o cliente finalizar a compra.
                        </p>
                        <div className="flex gap-3">
                            {[
                                { id: "cartpanda", label: "CartPanda Pay", color: "blue" },
                                { id: "stripe", label: "Stripe", color: "indigo" },
                            ].map((gw) => (
                                <button key={gw.id}
                                    onClick={() => setPreferredGateway(gw.id)}
                                    className={`flex-1 p-4 rounded-xl border-2 text-center transition-all cursor-pointer ${preferredGateway === gw.id
                                            ? "border-[#D9383A] bg-[#fef2f2]"
                                            : "border-gray-200 hover:border-gray-300"
                                        }`}>
                                    <p className={`text-sm font-bold ${preferredGateway === gw.id ? "text-[#D9383A]" : "text-gray-700"}`}>{gw.label}</p>
                                    <p className="text-[10px] text-gray-400 mt-1">
                                        {gw.id === "cartpanda" ? "Recomendado para Brasil" : "Global"}
                                    </p>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* ═══ GENERAL ═══ */}
                <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                    <div className="px-5 py-4 border-b border-gray-100">
                        <h2 className="text-[15px] font-bold text-gray-900">Geral</h2>
                    </div>
                    <div className="p-5 space-y-4">
                        <div>
                            <label className={labelClass}>Nome da Loja</label>
                            <input value={storeName} onChange={(e) => setStoreName(e.target.value)} className={inputClass} />
                        </div>
                        <div>
                            <label className={labelClass}>Cor Primária</label>
                            <div className="flex items-center gap-3">
                                <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)}
                                    className="w-10 h-10 rounded-lg border border-gray-300 cursor-pointer" />
                                <input value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)}
                                    className="w-32 h-10 px-3 text-sm font-mono border border-gray-300 rounded-md outline-none focus:border-[#D9383A]" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* ═══ PAYMENT METHODS ═══ */}
                <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                    <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-gray-400" />
                        <h2 className="text-[15px] font-bold text-gray-900">Pagamento</h2>
                    </div>
                    <div className="p-5">
                        <div className="flex items-center gap-6">
                            {[
                                { label: "Cartão", value: cardEnabled, set: setCardEnabled },
                                { label: "Pix", value: pixEnabled, set: setPixEnabled },
                                { label: "Boleto", value: boletoEnabled, set: setBoletoEnabled },
                            ].map(({ label, value, set }) => (
                                <label key={label} className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={value} onChange={(e) => set(e.target.checked)}
                                        className="w-4 h-4 rounded border-gray-300 text-[#D9383A] focus:ring-[#D9383A]" />
                                    <span className="text-sm font-medium text-gray-700">{label}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                </div>

                {/* ═══ WEBHOOKS ═══ */}
                <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                    <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
                        <Webhook className="w-4 h-4 text-gray-400" />
                        <h2 className="text-[15px] font-bold text-gray-900">Webhooks</h2>
                    </div>
                    <div className="p-5 space-y-4">
                        <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                            <p className="text-[11px] font-semibold text-gray-500 uppercase mb-1">Endpoint URL (CartPanda)</p>
                            <code className="text-sm text-gray-700 font-mono break-all">
                                {typeof window !== "undefined" ? window.location.origin : "https://seudominio.com"}/api/webhooks/cartpanda
                            </code>
                        </div>
                        <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                            <p className="text-[11px] font-semibold text-gray-500 uppercase mb-1">Endpoint URL (Shopify Cart Sync)</p>
                            <code className="text-sm text-gray-700 font-mono break-all">
                                {typeof window !== "undefined" ? window.location.origin : "https://seudominio.com"}/api/shopify/cart-sync
                            </code>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
