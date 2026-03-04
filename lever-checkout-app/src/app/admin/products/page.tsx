"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Package, X, Loader2 } from "lucide-react";

interface Product {
    id: string;
    name: string;
    description: string | null;
    sku: string;
    price: number;
    original_price: number | null;
    stock: number;
    active: boolean;
}

export default function ProductsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [saving, setSaving] = useState(false);

    // Form fields
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [sku, setSku] = useState("");
    const [price, setPrice] = useState("");
    const [originalPrice, setOriginalPrice] = useState("");
    const [stock, setStock] = useState("");

    const loadProducts = () => {
        fetch("/api/products")
            .then((r) => r.json())
            .then((d) => { if (d.success) setProducts(d.data || []); })
            .finally(() => setLoading(false));
    };

    useEffect(() => { loadProducts(); }, []);

    const openCreate = () => {
        setEditingProduct(null);
        setName(""); setDescription(""); setSku(""); setPrice(""); setOriginalPrice(""); setStock("10");
        setShowModal(true);
    };

    const openEdit = (p: Product) => {
        setEditingProduct(p);
        setName(p.name);
        setDescription(p.description || "");
        setSku(p.sku);
        setPrice(String(p.price));
        setOriginalPrice(p.original_price ? String(p.original_price) : "");
        setStock(String(p.stock));
        setShowModal(true);
    };

    const handleSave = async () => {
        setSaving(true);
        const body = {
            name, description: description || null, sku,
            price: parseFloat(price), original_price: originalPrice ? parseFloat(originalPrice) : null,
            stock: parseInt(stock) || 0, active: true,
        };

        try {
            if (editingProduct) {
                await fetch(`/api/products/${editingProduct.id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(body),
                });
            } else {
                await fetch("/api/products", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(body),
                });
            }
            setShowModal(false);
            loadProducts();
        } catch (err) {
            console.error(err);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Deletar produto?")) return;
        await fetch(`/api/products/${id}`, { method: "DELETE" });
        loadProducts();
    };

    const fmt = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

    return (
        <>
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Produtos</h1>
                <button onClick={openCreate}
                    className="flex items-center gap-2 px-4 py-2 bg-[#D9383A] hover:bg-[#c13234] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer">
                    <Plus className="w-4 h-4" /> Novo Produto
                </button>
            </div>

            {/* Product grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {loading ? (
                    <div className="col-span-full p-8 text-center text-gray-400 text-sm">Carregando...</div>
                ) : products.length === 0 ? (
                    <div className="col-span-full p-8 text-center text-gray-400 text-sm">Nenhum produto cadastrado</div>
                ) : products.map((p) => (
                    <div key={p.id} className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                        <div className="h-32 bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
                            <Package className="w-10 h-10 text-gray-300" />
                        </div>
                        <div className="p-4">
                            <div className="flex items-start justify-between mb-2">
                                <div>
                                    <p className="text-sm font-bold text-gray-900">{p.name}</p>
                                    <p className="text-[11px] text-gray-400 font-mono">{p.sku}</p>
                                </div>
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${p.active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                                    {p.active ? "Ativo" : "Inativo"}
                                </span>
                            </div>
                            {p.description && (
                                <p className="text-[12px] text-gray-500 mb-3 line-clamp-2">{p.description}</p>
                            )}
                            <div className="flex items-end justify-between">
                                <div>
                                    {p.original_price && p.original_price > p.price && (
                                        <p className="text-[11px] text-gray-400 line-through">{fmt(p.original_price)}</p>
                                    )}
                                    <p className="text-lg font-bold text-gray-900">{fmt(p.price)}</p>
                                </div>
                                <p className="text-[12px] text-gray-500">{p.stock} em estoque</p>
                            </div>
                            <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
                                <button onClick={() => openEdit(p)}
                                    className="flex-1 flex items-center justify-center gap-1.5 py-2 text-[12px] font-semibold text-gray-600 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer">
                                    <Pencil className="w-3 h-3" /> Editar
                                </button>
                                <button onClick={() => handleDelete(p.id)}
                                    className="flex items-center justify-center p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer">
                                    <Trash2 className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4" onClick={() => setShowModal(false)}>
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                            <h3 className="text-[15px] font-bold text-gray-900">
                                {editingProduct ? "Editar Produto" : "Novo Produto"}
                            </h3>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-[11px] font-semibold text-gray-500 uppercase mb-1">Nome</label>
                                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Kit Skincare Premium"
                                    className="w-full h-10 px-3 text-sm border border-gray-300 rounded-md outline-none focus:border-[#D9383A] focus:ring-2 focus:ring-[#D9383A]/10" />
                            </div>
                            <div>
                                <label className="block text-[11px] font-semibold text-gray-500 uppercase mb-1">Descrição</label>
                                <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} placeholder="Descrição do produto..."
                                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md outline-none focus:border-[#D9383A] focus:ring-2 focus:ring-[#D9383A]/10 resize-none" />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-[11px] font-semibold text-gray-500 uppercase mb-1">SKU</label>
                                    <input value={sku} onChange={(e) => setSku(e.target.value)} placeholder="SKC-001"
                                        className="w-full h-10 px-3 text-sm border border-gray-300 rounded-md outline-none focus:border-[#D9383A] focus:ring-2 focus:ring-[#D9383A]/10" />
                                </div>
                                <div>
                                    <label className="block text-[11px] font-semibold text-gray-500 uppercase mb-1">Estoque</label>
                                    <input type="number" value={stock} onChange={(e) => setStock(e.target.value)} placeholder="50"
                                        className="w-full h-10 px-3 text-sm border border-gray-300 rounded-md outline-none focus:border-[#D9383A] focus:ring-2 focus:ring-[#D9383A]/10" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-[11px] font-semibold text-gray-500 uppercase mb-1">Preço (R$)</label>
                                    <input type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="297.00"
                                        className="w-full h-10 px-3 text-sm border border-gray-300 rounded-md outline-none focus:border-[#D9383A] focus:ring-2 focus:ring-[#D9383A]/10" />
                                </div>
                                <div>
                                    <label className="block text-[11px] font-semibold text-gray-500 uppercase mb-1">Preço original (R$)</label>
                                    <input type="number" step="0.01" value={originalPrice} onChange={(e) => setOriginalPrice(e.target.value)} placeholder="449.90"
                                        className="w-full h-10 px-3 text-sm border border-gray-300 rounded-md outline-none focus:border-[#D9383A] focus:ring-2 focus:ring-[#D9383A]/10" />
                                </div>
                            </div>
                        </div>
                        <div className="px-6 py-4 border-t border-gray-100 flex gap-3 justify-end">
                            <button onClick={() => setShowModal(false)}
                                className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 rounded-lg cursor-pointer">
                                Cancelar
                            </button>
                            <button onClick={handleSave} disabled={saving || !name || !sku || !price}
                                className="px-5 py-2 bg-[#D9383A] hover:bg-[#c13234] disabled:bg-gray-300 text-white text-sm font-semibold rounded-lg flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed">
                                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                                {editingProduct ? "Salvar" : "Criar"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
