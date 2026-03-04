"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
    User, MessageSquare, Gift,
    CreditCard, QrCode, FileText as BoletoIcon,
    ShieldCheck, Lock, ChevronDown, Loader2, CheckCircle2, AlertCircle,
} from "lucide-react";
import {
    validateEmail, validateName, validateCPF, validateCNPJ,
    validatePhone, validateCEP,
    maskCPF, maskCNPJ, maskPhone, maskCEP, maskCardNumber, maskCardExp,
} from "@/lib/validation";
import { fetchAddress, type ViaCEPResponse } from "@/lib/viacep";

/* ─── Types ──────────────────────────────── */

interface FormData {
    email: string;
    name: string;
    doc: string;
    phone: string;
    cep: string;
    street: string;
    number: string;
    complement: string;
    neighborhood: string;
    city: string;
    state: string;
    message: string;
    cardNumber: string;
    cardName: string;
    cardExp: string;
    cardCvv: string;
}

type FormErrors = Partial<Record<keyof FormData, string>>;

/* ─── UI Primitives ──────────────────────── */

function Label({ children, error }: { children: React.ReactNode; error?: string }) {
    return (
        <span className={`block text-[11px] font-semibold uppercase tracking-wide mb-1 ${error ? "text-red-500" : "text-gray-500"}`}>
            {children}
        </span>
    );
}

function InputField({
    label, id, placeholder, type = "text", value, error, onChange, disabled = false, className = "",
}: {
    label: string; id: string; placeholder: string; type?: string;
    value: string; error?: string; onChange: (v: string) => void; disabled?: boolean; className?: string;
}) {
    return (
        <div className={className}>
            <Label error={error}>{label}</Label>
            <input
                id={id}
                type={type}
                placeholder={placeholder}
                value={value}
                disabled={disabled}
                onChange={(e) => onChange(e.target.value)}
                className={`w-full h-10 px-3 text-sm text-gray-900 placeholder:text-gray-400 bg-white border rounded-md outline-none transition-all disabled:bg-gray-50 disabled:text-gray-500 ${error
                    ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/10"
                    : "border-gray-300 focus:border-[#D9383A] focus:ring-2 focus:ring-[#D9383A]/10"
                    }`}
            />
            {error && <p className="mt-1 text-[11px] text-red-500 font-medium">{error}</p>}
        </div>
    );
}

function SectionCard({ title, number, children }: {
    title: string; number: number; children: React.ReactNode;
}) {
    return (
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
            <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[#D9383A] text-white text-[12px] font-bold">{number}</span>
                <h2 className="text-[15px] font-bold text-gray-900">{title}</h2>
            </div>
            <div className="p-5">{children}</div>
        </div>
    );
}

/* ─── Checkout Flow ──────────────────────── */

export default function CheckoutFlow() {
    const [paymentMethod, setPaymentMethod] = useState<"credit_card" | "pix" | "boleto">("credit_card");
    const [personType, setPersonType] = useState<"fisica" | "juridica">("fisica");
    const [shipping, setShipping] = useState("pac");
    const [submitting, setSubmitting] = useState(false);
    const [submitResult, setSubmitResult] = useState<{ ok: boolean; msg: string } | null>(null);
    const [cepLoading, setCepLoading] = useState(false);
    const [bumpActive, setBumpActive] = useState(false);

    const [form, setForm] = useState<FormData>({
        email: "", name: "", doc: "", phone: "",
        cep: "", street: "", number: "", complement: "", neighborhood: "", city: "", state: "",
        message: "",
        cardNumber: "", cardName: "", cardExp: "", cardCvv: "",
    });

    const [errors, setErrors] = useState<FormErrors>({});
    const [touched, setTouched] = useState<Set<string>>(new Set());

    // Update field
    const set = useCallback((field: keyof FormData, raw: string) => {
        let value = raw;
        // Apply masks
        if (field === "doc") value = personType === "fisica" ? maskCPF(raw) : maskCNPJ(raw);
        if (field === "phone") value = maskPhone(raw);
        if (field === "cep") value = maskCEP(raw);
        if (field === "cardNumber") value = maskCardNumber(raw);
        if (field === "cardExp") value = maskCardExp(raw);
        if (field === "cardCvv") value = raw.replace(/\D/g, "").slice(0, 4);

        setForm((p) => ({ ...p, [field]: value }));

        // Clear error on type
        if (errors[field]) setErrors((p) => ({ ...p, [field]: undefined }));
    }, [personType, errors]);

    // Mark field as touched on blur
    const blur = useCallback((field: keyof FormData) => {
        setTouched((p) => new Set(p).add(field));
    }, []);

    // CEP auto-fill
    const handleCEPBlur = useCallback(async () => {
        blur("cep");
        const cepErr = validateCEP(form.cep);
        if (cepErr) {
            setErrors((p) => ({ ...p, cep: cepErr }));
            return;
        }
        setCepLoading(true);
        const addr = await fetchAddress(form.cep);
        setCepLoading(false);
        if (addr) {
            setForm((p) => ({
                ...p,
                street: addr.logradouro || p.street,
                neighborhood: addr.bairro || p.neighborhood,
                city: addr.localidade || p.city,
                state: addr.uf || p.state,
            }));
        } else {
            setErrors((p) => ({ ...p, cep: "CEP não encontrado" }));
        }
    }, [form.cep, blur]);

    // Validate all
    const validate = (): boolean => {
        const errs: FormErrors = {};
        errs.email = validateEmail(form.email) ?? undefined;
        errs.name = validateName(form.name) ?? undefined;
        errs.doc = (personType === "fisica" ? validateCPF(form.doc) : validateCNPJ(form.doc)) ?? undefined;
        errs.phone = validatePhone(form.phone) ?? undefined;
        errs.cep = validateCEP(form.cep) ?? undefined;

        if (paymentMethod === "credit_card") {
            if (!form.cardNumber.replace(/\D/g, "") || form.cardNumber.replace(/\D/g, "").length < 13)
                errs.cardNumber = "Número do cartão inválido";
            if (!form.cardName.trim()) errs.cardName = "Nome no cartão é obrigatório";
            if (!form.cardExp.replace(/\D/g, "") || form.cardExp.replace(/\D/g, "").length < 4)
                errs.cardExp = "Validade inválida";
            if (!form.cardCvv || form.cardCvv.length < 3) errs.cardCvv = "CVV inválido";
        }

        // Remove undefined entries
        const clean: FormErrors = {};
        for (const [k, v] of Object.entries(errs)) {
            if (v) clean[k as keyof FormData] = v;
        }
        setErrors(clean);
        // Mark all as touched
        setTouched(new Set(Object.keys(form)));
        return Object.keys(clean).length === 0;
    };

    // Submit
    const handleSubmit = async () => {
        if (!validate()) return;

        setSubmitting(true);
        setSubmitResult(null);

        try {
            // 1. Create/update customer
            const customerRes = await fetch("/api/customers", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: form.email,
                    name: form.name,
                    phone: form.phone.replace(/\D/g, ""),
                    cpf_cnpj: form.doc.replace(/\D/g, ""),
                    address_cep: form.cep.replace(/\D/g, ""),
                    address_street: form.street,
                    address_number: form.number,
                    address_complement: form.complement,
                    address_neighborhood: form.neighborhood,
                    address_city: form.city,
                    address_state: form.state,
                }),
            });
            const customerData = await customerRes.json();
            if (!customerData.success) throw new Error(customerData.error);

            // 2. Create checkout session
            const shippingCost = shipping === "pac" ? 18.9 : 35.5;
            const subtotal = 297;
            const bumpAmt = bumpActive ? 89.9 : 0;
            const cartTot = subtotal + bumpAmt;
            const discount = paymentMethod === "pix" ? cartTot * 0.05 : 0;

            const sessionRes = await fetch("/api/checkout/sessions", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    items: [{ product_id: "SKC-PREM-001", name: "Kit Skincare Premium", quantity: 1, unit_price: subtotal }],
                    bumps: bumpActive ? [{ product_id: "SER-VITC-001", name: "Sérum Vitamina C", quantity: 1, unit_price: 89.9 }] : [],
                    shipping_cost: shippingCost,
                    shipping_method: shipping,
                    payment_method: paymentMethod,
                    discount,
                    source: "manual",
                }),
            });
            const sessionData = await sessionRes.json();
            if (!sessionData.success) throw new Error(sessionData.error);

            // 3. Link customer to session
            await fetch(`/api/checkout/sessions/${sessionData.data.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ customer_id: customerData.data.id }),
            });

            // 4. Process payment via CartPanda gateway
            const gatewayRes = await fetch("/api/gateways/cartpanda/process", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    session_id: sessionData.data.id,
                    payment_method: paymentMethod,
                    card_data: paymentMethod === "credit_card" ? {
                        number: form.cardNumber,
                        holder_name: form.cardName,
                        exp_month: form.cardExp.split("/")[0],
                        exp_year: form.cardExp.split("/")[1],
                        cvv: form.cardCvv,
                    } : undefined,
                    customer: {
                        name: form.name,
                        email: form.email,
                        cpf_cnpj: form.doc.replace(/\D/g, ""),
                        phone: form.phone.replace(/\D/g, ""),
                        address: {
                            street: form.street,
                            number: form.number,
                            complement: form.complement,
                            neighborhood: form.neighborhood,
                            city: form.city,
                            state: form.state,
                            cep: form.cep.replace(/\D/g, ""),
                        },
                    },
                }),
            });
            const gatewayData = await gatewayRes.json();

            // 5. Redirect to success page
            window.location.href = `/checkout/${sessionData.data.id}/success`;
        } catch (err: any) {
            setSubmitResult({ ok: false, msg: err.message || "Erro ao processar pedido" });
        } finally {
            setSubmitting(false);
        }
    };

    const shippingOpts = [
        { id: "pac", label: "Correios PAC", price: 18.9, days: "6–12 dias" },
        { id: "sedex", label: "Correios SEDEX", price: 35.5, days: "2–5 dias" },
    ];

    const shippingCost = shipping === "pac" ? 18.9 : 35.5;
    const subtotal = 297;
    const bumpPrice = 89.9;
    const cartTotal = subtotal + (bumpActive ? bumpPrice : 0);
    const pixDiscount = paymentMethod === "pix" ? cartTotal * 0.05 : 0;
    const total = cartTotal - pixDiscount + shippingCost;

    const radioCircle = (active: boolean, color = "#D9383A") => (
        <div
            className="flex-shrink-0 w-[18px] h-[18px] rounded-full border-2 flex items-center justify-center transition-all"
            style={{ borderColor: active ? color : "#d1d5db" }}
        >
            {active && <div className="w-[8px] h-[8px] rounded-full" style={{ background: color }} />}
        </div>
    );

    const fmt = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

    return (
        <div className="max-w-[1100px] mx-auto px-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">

                {/* ═══ COL 1 — IDENTIFICATION ═══ */}
                <SectionCard number={1} title="Identificação">
                    <div className="flex items-center gap-6 mb-5">
                        {(["fisica", "juridica"] as const).map((t) => (
                            <button key={t} type="button" onClick={() => setPersonType(t)} className="flex items-center gap-2 cursor-pointer">
                                {radioCircle(personType === t)}
                                <span className="text-sm font-medium text-gray-700">
                                    {t === "fisica" ? "Pessoa Física" : "Pessoa Jurídica"}
                                </span>
                            </button>
                        ))}
                    </div>

                    <div className="space-y-3">
                        <InputField label="E-mail" id="email" placeholder="seu@email.com" type="email"
                            value={form.email} error={touched.has("email") ? errors.email : undefined}
                            onChange={(v) => set("email", v)} />

                        <InputField label="Nome completo" id="name" placeholder="João da Silva"
                            value={form.name} error={touched.has("name") ? errors.name : undefined}
                            onChange={(v) => set("name", v)} />

                        <div className="grid grid-cols-2 gap-3">
                            <InputField
                                label={personType === "fisica" ? "CPF" : "CNPJ"} id="doc"
                                placeholder={personType === "fisica" ? "000.000.000-00" : "00.000.000/0000-00"}
                                value={form.doc} error={touched.has("doc") ? errors.doc : undefined}
                                onChange={(v) => set("doc", v)} />

                            <InputField label="Celular" id="phone" placeholder="(11) 99999-9999" type="tel"
                                value={form.phone} error={touched.has("phone") ? errors.phone : undefined}
                                onChange={(v) => set("phone", v)} />
                        </div>
                    </div>

                    <p className="mt-4 text-[12px] text-gray-500">
                        Já tem conta?{" "}
                        <span className="text-[#D9383A] font-semibold cursor-pointer hover:underline">Identifique-se</span>
                    </p>
                </SectionCard>

                {/* ═══ COL 2 — DELIVERY ═══ */}
                <div className="flex flex-col gap-5">
                    <SectionCard number={2} title="Entrega">
                        <div className="mb-4 relative">
                            <InputField label="CEP" id="cep" placeholder="00000-000"
                                value={form.cep} error={touched.has("cep") ? errors.cep : undefined}
                                onChange={(v) => set("cep", v)} />
                            {cepLoading && (
                                <div className="absolute right-3 top-7">
                                    <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
                                </div>
                            )}
                            <button
                                type="button"
                                onClick={handleCEPBlur}
                                className="mt-2 text-[12px] text-[#D9383A] font-semibold cursor-pointer hover:underline"
                            >
                                Buscar endereço
                            </button>
                        </div>

                        {/* Address fields (auto-filled by ViaCEP) */}
                        {form.street && (
                            <div className="space-y-3 mb-4 p-3 bg-gray-50 rounded-lg border border-gray-100">
                                <div className="grid grid-cols-3 gap-3">
                                    <InputField label="Rua" id="street" placeholder="" value={form.street} disabled
                                        onChange={(v) => set("street", v)} className="col-span-2" />
                                    <InputField label="Nº" id="number" placeholder="100"
                                        value={form.number} onChange={(v) => set("number", v)} />
                                </div>
                                <InputField label="Complemento" id="complement" placeholder="Apto, bloco..."
                                    value={form.complement} onChange={(v) => set("complement", v)} />
                                <div className="grid grid-cols-3 gap-3">
                                    <InputField label="Bairro" id="neighborhood" placeholder="" value={form.neighborhood}
                                        disabled onChange={(v) => set("neighborhood", v)} />
                                    <InputField label="Cidade" id="city" placeholder="" value={form.city}
                                        disabled onChange={(v) => set("city", v)} />
                                    <InputField label="UF" id="state" placeholder="" value={form.state}
                                        disabled onChange={(v) => set("state", v)} />
                                </div>
                            </div>
                        )}

                        <Label>Opção de Frete</Label>
                        <div className="space-y-2">
                            {shippingOpts.map((opt) => (
                                <button key={opt.id} type="button" onClick={() => setShipping(opt.id)}
                                    className={`w-full flex items-center gap-3 p-3 rounded-lg border text-left transition-all cursor-pointer ${shipping === opt.id ? "border-[#D9383A] bg-[#fef2f2]" : "border-gray-200 bg-white hover:border-gray-300"
                                        }`}
                                >
                                    {radioCircle(shipping === opt.id)}
                                    <div className="flex-1">
                                        <span className="block text-sm font-semibold text-gray-900">{opt.label}</span>
                                        <span className="block text-[11px] text-gray-500 mt-0.5">{opt.days}</span>
                                    </div>
                                    <span className="text-sm font-bold text-gray-900 ml-auto">{fmt(opt.price)}</span>
                                </button>
                            ))}
                        </div>
                    </SectionCard>

                    {/* Message */}
                    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                        <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100">
                            <MessageSquare className="w-4 h-4 text-gray-400" />
                            <h3 className="text-[14px] font-bold text-gray-800">Mensagem (opcional)</h3>
                        </div>
                        <div className="p-5">
                            <textarea rows={3} placeholder="Observações sobre a entrega..." value={form.message}
                                onChange={(e) => set("message", e.target.value)}
                                className="w-full px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 bg-white border border-gray-300 rounded-md outline-none focus:border-[#D9383A] focus:ring-2 focus:ring-[#D9383A]/10 transition-all resize-none" />
                        </div>
                    </div>
                </div>

                {/* ═══ COL 3 — SUMMARY + PAYMENT ═══ */}
                <div className="flex flex-col gap-5">

                    {/* Order Summary */}
                    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                        <div className="px-5 py-4 border-b border-gray-100">
                            <h3 className="text-[15px] font-bold text-gray-900">Resumo do Pedido</h3>
                        </div>
                        <div className="p-5 space-y-3">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 bg-gray-100 rounded-md flex items-center justify-center text-xl flex-shrink-0">🧴</div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-gray-900 truncate">Kit Skincare Premium</p>
                                    <p className="text-[12px] text-gray-500">Completo — 5 itens</p>
                                </div>
                                <div className="text-right flex-shrink-0">
                                    <p className="text-[11px] text-gray-400 line-through">R$ 449,90</p>
                                    <p className="text-sm font-bold text-gray-900">{fmt(subtotal)}</p>
                                </div>
                            </div>

                            <div className="pt-3 space-y-2 border-t border-gray-100">
                                <div className="flex justify-between text-sm text-gray-600">
                                    <span>Subtotal</span><span className="font-medium">{fmt(subtotal)}</span>
                                </div>
                                {bumpActive && (
                                    <div className="flex justify-between text-sm text-[#D9383A]">
                                        <span>+ Sérum Vitamina C</span><span className="font-medium">{fmt(89.9)}</span>
                                    </div>
                                )}
                                {pixDiscount > 0 && (
                                    <div className="flex justify-between text-sm text-green-600">
                                        <span>Desconto Pix (5%)</span><span className="font-medium">-{fmt(pixDiscount)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between text-sm text-gray-600">
                                    <span>Frete ({shipping === "pac" ? "PAC" : "SEDEX"})</span>
                                    <span className="font-medium">{fmt(shippingCost)}</span>
                                </div>
                            </div>

                            <div className="pt-3 border-t border-gray-200 flex justify-between items-end">
                                <span className="text-[15px] font-bold text-gray-900">Total</span>
                                <div className="text-right">
                                    <p className="text-xl font-black text-[#D9383A]">{fmt(total)}</p>
                                    <p className="text-[11px] text-gray-500">ou 12x de {fmt(total / 12)}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Order Bump */}
                    <button
                        type="button"
                        onClick={() => setBumpActive(!bumpActive)}
                        className={`w-full bg-white border-2 rounded-xl shadow-sm overflow-hidden text-left transition-all cursor-pointer ${bumpActive ? "border-[#D9383A] ring-2 ring-[#D9383A]/10" : "border-dashed border-gray-300 hover:border-gray-400"
                            }`}
                    >
                        <div className={`px-4 py-2 text-[11px] font-bold uppercase tracking-wide flex items-center gap-1.5 ${bumpActive ? "bg-[#D9383A] text-white" : "bg-gray-50 text-gray-500"
                            }`}>
                            <Gift className="w-3.5 h-3.5" />
                            Oferta Especial
                        </div>
                        <div className="p-4 flex items-center gap-3">
                            <div className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${bumpActive ? "bg-[#D9383A] border-[#D9383A]" : "border-gray-300 bg-white"
                                }`}>
                                {bumpActive && (
                                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                    </svg>
                                )}
                            </div>
                            <div className="w-10 h-10 bg-gradient-to-br from-amber-50 to-amber-100 rounded-md flex items-center justify-center text-lg flex-shrink-0">💧</div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold text-gray-900">Adicione o Sérum Vitamina C</p>
                                <p className="text-[11px] text-gray-500 mt-0.5">Fórmula exclusiva com 20% de Vitamina C pura</p>
                            </div>
                            <div className="text-right flex-shrink-0">
                                <p className="text-[15px] font-black text-[#D9383A]">+ {fmt(89.9)}</p>
                            </div>
                        </div>
                    </button>

                    {/* Payment */}
                    <SectionCard number={3} title="Pagamento">
                        <div className="space-y-2 mb-5">
                            {/* Card */}
                            <button type="button" onClick={() => setPaymentMethod("credit_card")}
                                className={`w-full flex items-center gap-3 p-3 rounded-lg border text-left transition-all cursor-pointer ${paymentMethod === "credit_card" ? "border-[#D9383A] bg-[#fef2f2]" : "border-gray-200 bg-white hover:border-gray-300"
                                    }`}
                            >
                                {radioCircle(paymentMethod === "credit_card")}
                                <div className="flex items-center gap-2 flex-1">
                                    <CreditCard className="w-4 h-4 text-gray-500" />
                                    <span className="text-sm font-semibold text-gray-800">Cartão de Crédito</span>
                                </div>
                                <div className="flex gap-1">
                                    {["VI", "MC", "ELO"].map(b => (
                                        <span key={b} className="text-[9px] font-bold text-gray-500 border border-gray-200 px-1 py-0.5 rounded">{b}</span>
                                    ))}
                                </div>
                            </button>

                            {/* Pix */}
                            <button type="button" onClick={() => setPaymentMethod("pix")}
                                className={`w-full flex items-center gap-3 p-3 rounded-lg border text-left transition-all cursor-pointer ${paymentMethod === "pix" ? "border-[#32BCAD] bg-[#f0fdf9]" : "border-gray-200 bg-white hover:border-gray-300"
                                    }`}
                            >
                                {radioCircle(paymentMethod === "pix", "#32BCAD")}
                                <div className="flex items-center gap-2 flex-1">
                                    <QrCode className="w-4 h-4 text-[#32BCAD]" />
                                    <span className="text-sm font-semibold text-gray-800">Pix</span>
                                </div>
                                <span className="text-[11px] font-bold text-[#059669] bg-[#D1FAE5] px-2 py-0.5 rounded-full">5% OFF</span>
                            </button>

                            {/* Boleto */}
                            <button type="button" onClick={() => setPaymentMethod("boleto")}
                                className={`w-full flex items-center gap-3 p-3 rounded-lg border text-left transition-all cursor-pointer ${paymentMethod === "boleto" ? "border-gray-900 bg-gray-50" : "border-gray-200 bg-white hover:border-gray-300"
                                    }`}
                            >
                                {radioCircle(paymentMethod === "boleto", "#111827")}
                                <div className="flex items-center gap-2 flex-1">
                                    <BoletoIcon className="w-4 h-4 text-gray-500" />
                                    <span className="text-sm font-semibold text-gray-800">Boleto Bancário</span>
                                </div>
                            </button>
                        </div>

                        {/* Card form */}
                        {paymentMethod === "credit_card" && (
                            <div className="space-y-3 mb-5">
                                <InputField label="Número do cartão" id="cardNum" placeholder="0000 0000 0000 0000"
                                    value={form.cardNumber} error={touched.has("cardNumber") ? errors.cardNumber : undefined}
                                    onChange={(v) => set("cardNumber", v)} />
                                <InputField label="Nome no cartão" id="cardName" placeholder="NOME IMPRESSO"
                                    value={form.cardName} error={touched.has("cardName") ? errors.cardName : undefined}
                                    onChange={(v) => set("cardName", v)} />
                                <div className="grid grid-cols-2 gap-3">
                                    <InputField label="Validade" id="cardExp" placeholder="MM/AA"
                                        value={form.cardExp} error={touched.has("cardExp") ? errors.cardExp : undefined}
                                        onChange={(v) => set("cardExp", v)} />
                                    <InputField label="CVV" id="cardCvv" placeholder="123"
                                        value={form.cardCvv} error={touched.has("cardCvv") ? errors.cardCvv : undefined}
                                        onChange={(v) => set("cardCvv", v)} />
                                </div>
                                <div>
                                    <Label>Parcelas</Label>
                                    <div className="relative">
                                        <select className="w-full h-10 pl-3 pr-8 text-sm text-gray-900 bg-white border border-gray-300 rounded-md outline-none focus:border-[#D9383A] focus:ring-2 focus:ring-[#D9383A]/10 appearance-none cursor-pointer transition-all">
                                            <option>1x de {fmt(total)} — sem juros</option>
                                            <option>2x de {fmt(total / 2)} — sem juros</option>
                                            <option>3x de {fmt(total / 3)} — sem juros</option>
                                            <option>6x de {fmt(total / 6)}</option>
                                            <option>12x de {fmt(total / 12)}</option>
                                        </select>
                                        <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                                    </div>
                                </div>
                            </div>
                        )}

                        {paymentMethod === "pix" && (
                            <div className="mb-5 p-4 bg-[#f0fdf9] border border-[#A7F3D0] rounded-lg text-center">
                                <QrCode className="w-9 h-9 text-[#32BCAD] mx-auto mb-2" />
                                <p className="text-sm font-bold text-gray-800">Pague com Pix</p>
                                <p className="text-[12px] text-gray-500 mt-1">O QR Code será gerado após confirmar o pedido.</p>
                            </div>
                        )}

                        {paymentMethod === "boleto" && (
                            <div className="mb-5 p-4 bg-gray-50 border border-gray-200 rounded-lg text-center">
                                <BoletoIcon className="w-9 h-9 text-gray-400 mx-auto mb-2" />
                                <p className="text-sm font-bold text-gray-800">Boleto Bancário</p>
                                <p className="text-[12px] text-gray-500 mt-1">Aprovação em até 2 dias úteis.</p>
                            </div>
                        )}

                        {/* Submit Result */}
                        {submitResult && (
                            <div className={`mb-4 p-3 rounded-lg flex items-center gap-2 text-sm font-medium ${submitResult.ok
                                ? "bg-green-50 border border-green-200 text-green-800"
                                : "bg-red-50 border border-red-200 text-red-800"
                                }`}>
                                {submitResult.ok ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                                {submitResult.msg}
                            </div>
                        )}

                        {/* CTA */}
                        <button
                            type="button"
                            onClick={handleSubmit}
                            disabled={submitting}
                            className="w-full h-12 rounded-lg bg-[#16A34A] hover:bg-[#15803D] disabled:bg-gray-300 text-white text-[15px] font-bold flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer disabled:cursor-not-allowed"
                        >
                            {submitting ? (
                                <><Loader2 className="w-4 h-4 animate-spin" /> Processando...</>
                            ) : (
                                <><Lock className="w-4 h-4" /> Finalizar Compra</>
                            )}
                        </button>

                        <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#15803D]">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            Site Protegido — SSL 256 bits
                        </div>
                    </SectionCard>
                </div>

            </div>
        </div>
    );
}
