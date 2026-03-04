"use client";

import { useEffect, useState } from "react";
import { Search, Filter } from "lucide-react";

interface Order {
    id: string;
    status: string;
    total: number;
    subtotal: number;
    shipping_cost: number;
    discount: number;
    payment_method: string | null;
    shipping_method: string | null;
    source: string | null;
    created_at: string;
    items_data: any[];
}

export default function OrdersPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("all");

    useEffect(() => {
        fetch("/api/checkout/sessions")
            .then((r) => r.json())
            .then((d) => { if (d.success) setOrders(d.data || []); })
            .finally(() => setLoading(false));
    }, []);

    const filtered = filter === "all" ? orders : orders.filter((o) => o.status === filter);
    const fmt = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    const fmtDate = (d: string) => new Date(d).toLocaleDateString("pt-BR", {
        day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit",
    });

    const statusMap: Record<string, { text: string; color: string }> = {
        pending: { text: "Pendente", color: "bg-yellow-100 text-yellow-700" },
        processing: { text: "Processando", color: "bg-blue-100 text-blue-700" },
        completed: { text: "Completo", color: "bg-green-100 text-green-700" },
        expired: { text: "Expirado", color: "bg-gray-100 text-gray-500" },
        abandoned: { text: "Abandonado", color: "bg-red-100 text-red-700" },
    };

    const filters = [
        { value: "all", label: "Todos" },
        { value: "pending", label: "Pendentes" },
        { value: "completed", label: "Completos" },
        { value: "expired", label: "Expirados" },
    ];

    return (
        <>
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Pedidos</h1>
                <span className="text-sm text-gray-500">{orders.length} pedidos</span>
            </div>

            {/* Filters */}
            <div className="flex gap-2 mb-4">
                {filters.map((f) => (
                    <button
                        key={f.value}
                        onClick={() => setFilter(f.value)}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${filter === f.value
                                ? "bg-[#D9383A] text-white"
                                : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
                            }`}
                    >
                        {f.label}
                    </button>
                ))}
            </div>

            {/* Table */}
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                {loading ? (
                    <div className="p-8 text-center text-gray-400 text-sm">Carregando...</div>
                ) : filtered.length === 0 ? (
                    <div className="p-8 text-center text-gray-400 text-sm">Nenhum pedido encontrado</div>
                ) : (
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-gray-100 text-[11px] text-gray-500 uppercase tracking-wide">
                                <th className="text-left px-5 py-3 font-semibold">ID</th>
                                <th className="text-left px-3 py-3 font-semibold">Itens</th>
                                <th className="text-left px-3 py-3 font-semibold">Status</th>
                                <th className="text-left px-3 py-3 font-semibold">Pagamento</th>
                                <th className="text-left px-3 py-3 font-semibold">Frete</th>
                                <th className="text-right px-3 py-3 font-semibold">Total</th>
                                <th className="text-right px-5 py-3 font-semibold">Data</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((o) => {
                                const st = statusMap[o.status] ?? statusMap.pending;
                                const itemCount = Array.isArray(o.items_data) ? o.items_data.length : 0;
                                return (
                                    <tr key={o.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                                        <td className="px-5 py-3 font-mono text-[12px] text-gray-500">{o.id.slice(0, 8)}</td>
                                        <td className="px-3 py-3 text-gray-700">{itemCount} item(s)</td>
                                        <td className="px-3 py-3">
                                            <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold ${st.color}`}>
                                                {st.text}
                                            </span>
                                        </td>
                                        <td className="px-3 py-3 text-gray-600 capitalize">{o.payment_method?.replace("_", " ") || "—"}</td>
                                        <td className="px-3 py-3 text-gray-600 uppercase text-[12px]">{o.shipping_method || "—"}</td>
                                        <td className="px-3 py-3 text-right font-semibold text-gray-900">{fmt(o.total)}</td>
                                        <td className="px-5 py-3 text-right text-gray-500 text-[12px]">{fmtDate(o.created_at)}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>
        </>
    );
}
