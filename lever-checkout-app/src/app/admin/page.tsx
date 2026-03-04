"use client";

import { useEffect, useState } from "react";
import { ShoppingBag, DollarSign, TrendingUp, Users, ArrowUpRight } from "lucide-react";

interface SessionRow {
    id: string;
    status: string;
    total: number;
    payment_method: string | null;
    created_at: string;
    customers: { name: string; email: string } | null;
}

function StatCard({ label, value, sub, icon: Icon, color }: {
    label: string; value: string; sub: string; icon: any; color: string;
}) {
    return (
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
                <span className="text-[12px] font-semibold text-gray-500 uppercase tracking-wide">{label}</span>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
                    <Icon className="w-4 h-4" />
                </div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-[12px] text-gray-500 mt-1">{sub}</p>
        </div>
    );
}

export default function AdminDashboard() {
    const [sessions, setSessions] = useState<SessionRow[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("/api/checkout/sessions")
            .then((r) => r.json())
            .then((d) => {
                if (d.success) setSessions(d.data || []);
            })
            .finally(() => setLoading(false));
    }, []);

    const totalRevenue = sessions
        .filter((s) => s.status === "completed")
        .reduce((acc, s) => acc + (s.total || 0), 0);
    const totalOrders = sessions.length;
    const avgTicket = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    const fmt = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    const fmtDate = (d: string) => new Date(d).toLocaleDateString("pt-BR", {
        day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit",
    });

    const statusLabel: Record<string, { text: string; color: string }> = {
        pending: { text: "Pendente", color: "bg-yellow-100 text-yellow-700" },
        processing: { text: "Processando", color: "bg-blue-100 text-blue-700" },
        completed: { text: "Completo", color: "bg-green-100 text-green-700" },
        expired: { text: "Expirado", color: "bg-gray-100 text-gray-500" },
        abandoned: { text: "Abandonado", color: "bg-red-100 text-red-700" },
    };

    return (
        <>
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <StatCard label="Faturamento" value={fmt(totalRevenue)} sub="Total acumulado"
                    icon={DollarSign} color="bg-green-50 text-green-600" />
                <StatCard label="Pedidos" value={String(totalOrders)} sub="Total de sessões"
                    icon={ShoppingBag} color="bg-blue-50 text-blue-600" />
                <StatCard label="Ticket Médio" value={fmt(avgTicket)} sub="Por pedido"
                    icon={TrendingUp} color="bg-purple-50 text-purple-600" />
                <StatCard label="Clientes" value={String(new Set(sessions.map(s => s.customers?.email).filter(Boolean)).size)} sub="Únicos"
                    icon={Users} color="bg-amber-50 text-amber-600" />
            </div>

            {/* Recent orders */}
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                    <h2 className="text-[15px] font-bold text-gray-900">Últimos Pedidos</h2>
                    <a href="/admin/orders" className="text-[12px] font-semibold text-[#D9383A] hover:underline flex items-center gap-1 cursor-pointer">
                        Ver todos <ArrowUpRight className="w-3 h-3" />
                    </a>
                </div>

                {loading ? (
                    <div className="p-8 text-center text-gray-400 text-sm">Carregando...</div>
                ) : sessions.length === 0 ? (
                    <div className="p-8 text-center text-gray-400 text-sm">Nenhum pedido ainda</div>
                ) : (
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-gray-100 text-[11px] text-gray-500 uppercase tracking-wide">
                                <th className="text-left px-5 py-3 font-semibold">ID</th>
                                <th className="text-left px-3 py-3 font-semibold">Status</th>
                                <th className="text-left px-3 py-3 font-semibold">Pagamento</th>
                                <th className="text-right px-3 py-3 font-semibold">Total</th>
                                <th className="text-right px-5 py-3 font-semibold">Data</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sessions.slice(0, 10).map((s) => {
                                const st = statusLabel[s.status] ?? statusLabel.pending;
                                return (
                                    <tr key={s.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                                        <td className="px-5 py-3 font-mono text-[12px] text-gray-500">{s.id.slice(0, 8)}</td>
                                        <td className="px-3 py-3">
                                            <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold ${st.color}`}>
                                                {st.text}
                                            </span>
                                        </td>
                                        <td className="px-3 py-3 text-gray-600 capitalize">{s.payment_method?.replace("_", " ") || "—"}</td>
                                        <td className="px-3 py-3 text-right font-semibold text-gray-900">{fmt(s.total)}</td>
                                        <td className="px-5 py-3 text-right text-gray-500 text-[12px]">{fmtDate(s.created_at)}</td>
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
