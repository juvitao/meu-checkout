"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn, signUp } from "@/lib/auth";
import { Lock, Mail, Eye, EyeOff, Loader2 } from "lucide-react";
import { Suspense } from "react";

function LoginForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const redirectTo = searchParams.get("redirect") || "/admin";

    const [mode, setMode] = useState<"login" | "register">("login");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setSuccess("");
        setLoading(true);

        try {
            if (mode === "login") {
                await signIn(email, password);
                router.push(redirectTo);
            } else {
                await signUp(email, password);
                setSuccess("Conta criada! Verifique seu e-mail ou faça login.");
                setMode("login");
            }
        } catch (err: any) {
            setError(err.message || "Erro ao autenticar");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">
            <div className="w-full max-w-md">
                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-14 h-14 bg-[#D9383A] rounded-2xl mb-4">
                        <span className="text-white text-2xl font-black">L</span>
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900">Lever Checkout</h1>
                    <p className="text-sm text-gray-500 mt-1">Painel Administrativo</p>
                </div>

                {/* Card */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex mb-6 bg-gray-100 rounded-lg p-1">
                        {(["login", "register"] as const).map((m) => (
                            <button
                                key={m}
                                type="button"
                                onClick={() => { setMode(m); setError(""); setSuccess(""); }}
                                className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all cursor-pointer ${mode === m ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
                                    }`}
                            >
                                {m === "login" ? "Entrar" : "Criar Conta"}
                            </button>
                        ))}
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wide mb-1">E-mail</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                                    placeholder="admin@lever.com"
                                    className="w-full h-10 pl-10 pr-3 text-sm text-gray-900 placeholder:text-gray-400 bg-white border border-gray-300 rounded-md outline-none focus:border-[#D9383A] focus:ring-2 focus:ring-[#D9383A]/10 transition-all" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wide mb-1">Senha</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input type={showPassword ? "text" : "password"} required value={password}
                                    onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" minLength={6}
                                    className="w-full h-10 pl-10 pr-10 text-sm text-gray-900 placeholder:text-gray-400 bg-white border border-gray-300 rounded-md outline-none focus:border-[#D9383A] focus:ring-2 focus:ring-[#D9383A]/10 transition-all" />
                                <button type="button" onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer">
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 font-medium">{error}</div>
                        )}
                        {success && (
                            <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700 font-medium">{success}</div>
                        )}

                        <button type="submit" disabled={loading}
                            className="w-full h-11 bg-[#D9383A] hover:bg-[#c13234] disabled:bg-gray-300 text-white text-sm font-bold rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed">
                            {loading ? (
                                <><Loader2 className="w-4 h-4 animate-spin" /> Processando...</>
                            ) : (mode === "login" ? "Entrar" : "Criar Conta")}
                        </button>
                    </form>
                </div>

                <p className="text-center text-[12px] text-gray-400 mt-6">
                    © {new Date().getFullYear()} Lever Checkout. Todos os direitos reservados.
                </p>
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-gray-100 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
        </div>}>
            <LoginForm />
        </Suspense>
    );
}
