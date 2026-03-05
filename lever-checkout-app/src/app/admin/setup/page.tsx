"use client";

import { useState } from "react";
import {
    Store, ShoppingCart, CreditCard, Code2, CheckCircle2,
    ChevronDown, ChevronUp, ExternalLink, Copy, Check,
} from "lucide-react";

const steps = [
    {
        id: 1,
        icon: Store,
        iconColor: "text-green-600 bg-green-50",
        title: "Conectar Shopify",
        description: "Crie um Custom App no painel do seu Shopify para gerar o Access Token.",
        instructions: [
            "Acesse o painel admin do Shopify da loja do seu cliente",
            "Vá em Settings → Apps and Sales Channels → Develop Apps",
            "Clique em 'Create an app' e dê o nome 'Lever Checkout'",
            "Em 'Configuration', ative os escopos de API: read_products, write_orders, read_orders, read_customers, write_customers",
            "Clique na aba 'API Credentials' e depois em 'Install app'",
            "Copie o 'Admin API access token' (começa com shpat_)",
            "Volte ao Lever → Configurações → Shopify",
            "Cole a URL da loja (ex: minha-loja.myshopify.com) e o Token",
            "Clique em 'Salvar Tudo'",
        ],
        link: { text: "Documentação Shopify", url: "https://shopify.dev/docs/apps/auth/admin-app-access-tokens" },
    },
    {
        id: 2,
        icon: Code2,
        iconColor: "text-purple-600 bg-purple-50",
        title: "Instalar Script no Tema",
        description: "Instale o snippet Liquid no tema do Shopify para redirecionar o checkout para o Lever.",
        instructions: [
            "No Shopify Admin, vá em: Online Store → Themes",
            "Clique nos 3 pontos do tema ativo e escolha 'Edit code'",
            "Na pasta 'Snippets', clique em 'Add a new snippet'",
            "Nomeie como 'lever-checkout' e cole o código do arquivo shopify/lever-checkout.liquid",
            "No arquivo 'lever-checkout.liquid', altere a variável LEVER_CHECKOUT_URL para a URL real do seu checkout (ex: https://meu-checkout-nine.vercel.app)",
            "Abra o arquivo 'layout/theme.liquid'",
            "Antes da tag </body>, adicione: {% render 'lever-checkout' %}",
            "Salve todos os arquivos",
        ],
        codeSnippet: "{% render 'lever-checkout' %}",
    },
    {
        id: 3,
        icon: ShoppingCart,
        iconColor: "text-blue-600 bg-blue-50",
        title: "Configurar CartPanda Pay",
        description: "Conecte o gateway CartPanda para processar pagamentos de cartão, Pix e boleto.",
        instructions: [
            "Acesse o painel do CartPanda Pay",
            "Vá em Configurações → API Keys",
            "Copie a 'Public Key' e a 'Secret Key'",
            "No Lever, vá em Configurações → CartPanda Pay",
            "Cole as duas chaves nos campos correspondentes",
            "Escolha 'CartPanda Pay' como Gateway Preferido",
            "Clique em 'Salvar Tudo'",
        ],
        link: { text: "Painel CartPanda", url: "https://app.cartpanda.com" },
    },
    {
        id: 4,
        icon: CreditCard,
        iconColor: "text-indigo-600 bg-indigo-50",
        title: "Configurar Stripe (Alternativo)",
        description: "Opção alternativa ao CartPanda. Use Stripe se preferir um gateway global.",
        instructions: [
            "Acesse o dashboard do Stripe (stripe.com/dashboard)",
            "Vá em Developers → API Keys",
            "Copie a 'Secret key' (sk_live_... ou sk_test_...)",
            "No Lever, vá em Configurações → Stripe",
            "Cole a Secret Key e o Webhook Secret (se usar webhooks)",
            "Escolha 'Stripe' como Gateway Preferido",
            "Clique em 'Salvar Tudo'",
        ],
        link: { text: "Dashboard Stripe", url: "https://dashboard.stripe.com" },
    },
];

export default function SetupPage() {
    const [expandedStep, setExpandedStep] = useState<number | null>(1);
    const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
    const [copiedCode, setCopiedCode] = useState(false);

    const toggleStep = (id: number) => {
        setExpandedStep(expandedStep === id ? null : id);
    };

    const markComplete = (id: number) => {
        const next = new Set(completedSteps);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        setCompletedSteps(next);
    };

    const copyCode = (code: string) => {
        navigator.clipboard.writeText(code);
        setCopiedCode(true);
        setTimeout(() => setCopiedCode(false), 2000);
    };

    const progress = Math.round((completedSteps.size / steps.length) * 100);

    return (
        <>
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Guia de Configuração</h1>
                <p className="text-sm text-gray-500 mt-1">
                    Siga os passos abaixo para conectar sua loja Shopify e gateway de pagamento ao Lever Checkout.
                </p>
            </div>

            {/* Progress bar */}
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5 mb-6">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold text-gray-900">Progresso</span>
                    <span className="text-sm font-bold text-[#D9383A]">{progress}%</span>
                </div>
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-[#D9383A] rounded-full transition-all duration-500"
                        style={{ width: `${progress}%` }} />
                </div>
                <p className="text-[11px] text-gray-400 mt-2">
                    {completedSteps.size} de {steps.length} etapas concluídas
                </p>
            </div>

            {/* Steps */}
            <div className="space-y-3">
                {steps.map((step) => {
                    const isExpanded = expandedStep === step.id;
                    const isComplete = completedSteps.has(step.id);
                    const Icon = step.icon;

                    return (
                        <div key={step.id}
                            className={`bg-white border rounded-xl shadow-sm overflow-hidden transition-all ${isComplete ? "border-green-200" : "border-gray-200"
                                }`}>
                            {/* Header */}
                            <button onClick={() => toggleStep(step.id)}
                                className="w-full px-5 py-4 flex items-center gap-4 cursor-pointer hover:bg-gray-50 transition-colors">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${isComplete ? "bg-green-50 text-green-600" : step.iconColor
                                    }`}>
                                    {isComplete ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                                </div>
                                <div className="flex-1 text-left">
                                    <p className={`text-sm font-bold ${isComplete ? "text-green-700 line-through" : "text-gray-900"}`}>
                                        Passo {step.id}: {step.title}
                                    </p>
                                    <p className="text-xs text-gray-500 mt-0.5">{step.description}</p>
                                </div>
                                {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                            </button>

                            {/* Expanded content */}
                            {isExpanded && (
                                <div className="px-5 pb-5 border-t border-gray-100">
                                    <ol className="space-y-2 mt-4">
                                        {step.instructions.map((inst, i) => (
                                            <li key={i} className="flex gap-3 text-sm text-gray-700">
                                                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-gray-100 text-gray-500 text-[10px] font-bold flex items-center justify-center">
                                                    {i + 1}
                                                </span>
                                                {inst}
                                            </li>
                                        ))}
                                    </ol>

                                    {step.codeSnippet && (
                                        <div className="mt-4 p-3 bg-gray-900 rounded-lg flex items-center justify-between">
                                            <code className="text-sm text-green-400 font-mono">{step.codeSnippet}</code>
                                            <button onClick={() => copyCode(step.codeSnippet!)}
                                                className="text-gray-400 hover:text-white transition-colors cursor-pointer">
                                                {copiedCode ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                                            </button>
                                        </div>
                                    )}

                                    {step.link && (
                                        <a href={step.link.url} target="_blank" rel="noopener noreferrer"
                                            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#D9383A] hover:underline">
                                            <ExternalLink className="w-3 h-3" /> {step.link.text}
                                        </a>
                                    )}

                                    <div className="mt-4 flex justify-end">
                                        <button onClick={() => markComplete(step.id)}
                                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${isComplete
                                                    ? "bg-gray-100 text-gray-600 hover:bg-gray-200"
                                                    : "bg-green-600 text-white hover:bg-green-700"
                                                }`}>
                                            <CheckCircle2 className="w-4 h-4" />
                                            {isComplete ? "Desmarcar" : "Marcar como Concluído"}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* API Endpoints reference */}
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden mt-6">
                <div className="px-5 py-4 border-b border-gray-100">
                    <h2 className="text-[15px] font-bold text-gray-900">Referência de Endpoints</h2>
                </div>
                <div className="p-5">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-gray-100">
                                    <th className="text-left py-2 pr-4 text-[11px] font-semibold text-gray-500 uppercase">Endpoint</th>
                                    <th className="text-left py-2 pr-4 text-[11px] font-semibold text-gray-500 uppercase">Método</th>
                                    <th className="text-left py-2 text-[11px] font-semibold text-gray-500 uppercase">Função</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {[
                                    { endpoint: "/api/shopify/cart-sync", method: "POST", desc: "Recebe carrinho Shopify → cria sessão" },
                                    { endpoint: "/api/shopify/products", method: "GET", desc: "Busca catálogo da loja Shopify" },
                                    { endpoint: "/api/gateways/cartpanda/process", method: "POST", desc: "Processa pagamento via CartPanda" },
                                    { endpoint: "/api/gateways/stripe/process", method: "POST", desc: "Processa pagamento via Stripe" },
                                    { endpoint: "/api/webhooks/shopify", method: "POST", desc: "Recebe eventos do Shopify" },
                                    { endpoint: "/api/webhooks/cartpanda", method: "POST", desc: "Recebe eventos do CartPanda" },
                                    { endpoint: "/api/webhooks/payments", method: "POST", desc: "Webhook genérico de pagamentos" },
                                    { endpoint: "/api/integrations", method: "GET/POST", desc: "Credenciais do merchant" },
                                ].map((row) => (
                                    <tr key={row.endpoint}>
                                        <td className="py-2 pr-4"><code className="text-xs font-mono bg-gray-50 px-2 py-0.5 rounded">{row.endpoint}</code></td>
                                        <td className="py-2 pr-4"><span className="text-xs font-bold text-[#D9383A]">{row.method}</span></td>
                                        <td className="py-2 text-xs text-gray-600">{row.desc}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
}
