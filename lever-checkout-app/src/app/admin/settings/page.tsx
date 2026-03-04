"use client";

import { useState } from "react";
import { Save, Key, CreditCard, Webhook, Loader2, CheckCircle2 } from "lucide-react";

export default function SettingsPage() {
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    // Store settings (frontend-only for now — will persist to store_settings table later)
    const [storeName, setStoreName] = useState("Lever Checkout");
    const [primaryColor, setPrimaryColor] = useState("#D9383A");
    const [stripeKey, setStripeKey] = useState("");
    const [stripeWebhookSecret, setStripeWebhookSecret] = useState("");
    const [cartpandaSecret, setCartpandaSecret] = useState("");
    const [pixEnabled, setPixEnabled] = useState(true);
    const [boletoEnabled, setBoletoEnabled] = useState(true);
    const [cardEnabled, setCardEnabled] = useState(true);

    const handleSave = async () => {
        setSaving(true);
        // TODO: Persist to Supabase store_settings table
        await new Promise((r) => setTimeout(r, 800));
        setSaving(false);
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    return (
        <>
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Configurações</h1>
                <button onClick={handleSave} disabled={saving}
                    className="flex items-center gap-2 px-4 py-2 bg-[#D9383A] hover:bg-[#c13234] disabled:bg-gray-300 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed">
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : saved ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                    {saving ? "Salvando..." : saved ? "Salvo!" : "Salvar"}
                </button>
            </div>

            <div className="space-y-6">
                {/* General */}
                <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                    <div className="px-5 py-4 border-b border-gray-100">
                        <h2 className="text-[15px] font-bold text-gray-900">Geral</h2>
                    </div>
                    <div className="p-5 space-y-4">
                        <div>
                            <label className="block text-[11px] font-semibold text-gray-500 uppercase mb-1">Nome da Loja</label>
                            <input value={storeName} onChange={(e) => setStoreName(e.target.value)}
                                className="w-full h-10 px-3 text-sm border border-gray-300 rounded-md outline-none focus:border-[#D9383A] focus:ring-2 focus:ring-[#D9383A]/10" />
                        </div>
                        <div>
                            <label className="block text-[11px] font-semibold text-gray-500 uppercase mb-1">Cor Primária</label>
                            <div className="flex items-center gap-3">
                                <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)}
                                    className="w-10 h-10 rounded-lg border border-gray-300 cursor-pointer" />
                                <input value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)}
                                    className="w-32 h-10 px-3 text-sm font-mono border border-gray-300 rounded-md outline-none focus:border-[#D9383A]" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Payment */}
                <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                    <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-gray-400" />
                        <h2 className="text-[15px] font-bold text-gray-900">Pagamento</h2>
                    </div>
                    <div className="p-5 space-y-4">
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

                {/* API Keys */}
                <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                    <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
                        <Key className="w-4 h-4 text-gray-400" />
                        <h2 className="text-[15px] font-bold text-gray-900">Chaves de API</h2>
                    </div>
                    <div className="p-5 space-y-4">
                        <div>
                            <label className="block text-[11px] font-semibold text-gray-500 uppercase mb-1">Stripe Secret Key</label>
                            <input type="password" value={stripeKey} onChange={(e) => setStripeKey(e.target.value)}
                                placeholder="sk_live_..."
                                className="w-full h-10 px-3 text-sm font-mono border border-gray-300 rounded-md outline-none focus:border-[#D9383A] focus:ring-2 focus:ring-[#D9383A]/10" />
                        </div>
                        <div>
                            <label className="block text-[11px] font-semibold text-gray-500 uppercase mb-1">Stripe Webhook Secret</label>
                            <input type="password" value={stripeWebhookSecret} onChange={(e) => setStripeWebhookSecret(e.target.value)}
                                placeholder="whsec_..."
                                className="w-full h-10 px-3 text-sm font-mono border border-gray-300 rounded-md outline-none focus:border-[#D9383A] focus:ring-2 focus:ring-[#D9383A]/10" />
                        </div>
                    </div>
                </div>

                {/* Webhooks */}
                <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                    <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
                        <Webhook className="w-4 h-4 text-gray-400" />
                        <h2 className="text-[15px] font-bold text-gray-900">Webhooks</h2>
                    </div>
                    <div className="p-5 space-y-4">
                        <div>
                            <label className="block text-[11px] font-semibold text-gray-500 uppercase mb-1">CartPanda Webhook Secret</label>
                            <input type="password" value={cartpandaSecret} onChange={(e) => setCartpandaSecret(e.target.value)}
                                placeholder="sua-chave-secreta"
                                className="w-full h-10 px-3 text-sm font-mono border border-gray-300 rounded-md outline-none focus:border-[#D9383A] focus:ring-2 focus:ring-[#D9383A]/10" />
                        </div>
                        <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                            <p className="text-[11px] font-semibold text-gray-500 uppercase mb-1">Endpoint URL</p>
                            <code className="text-sm text-gray-700 font-mono break-all">
                                {typeof window !== "undefined" ? window.location.origin : "https://seudominio.com"}/api/webhooks/cartpanda
                            </code>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
