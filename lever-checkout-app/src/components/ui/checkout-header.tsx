"use client";

import { useState, useEffect } from "react";
import { ShieldCheck, Lock } from "lucide-react";

function CountdownTimer() {
    const [time, setTime] = useState({ m: 14, s: 59 });
    useEffect(() => {
        const id = setInterval(() => {
            setTime(p => {
                if (p.s > 0) return { ...p, s: p.s - 1 };
                if (p.m > 0) return { m: p.m - 1, s: 59 };
                return { m: 14, s: 59 };
            });
        }, 1000);
        return () => clearInterval(id);
    }, []);
    const pad = (n: number) => String(n).padStart(2, "0");
    return (
        <span className="font-mono font-bold text-[12px] tabular-nums">
            {pad(time.m)}:{pad(time.s)}
        </span>
    );
}

export default function CheckoutHeader() {
    return (
        <div className="w-full">
            {/* Top announcement bar */}
            <div className="w-full bg-[#111827] text-white text-[12px]">
                <div className="max-w-[1100px] mx-auto px-4 h-9 flex items-center justify-between">
                    <span className="font-medium truncate mr-3">🔥 Últimas unidades! Frete grátis acima de R$&nbsp;199</span>
                    <div className="flex items-center gap-1.5 text-gray-300 flex-shrink-0">
                        <span className="hidden sm:inline">Oferta expira em</span>
                        <span className="sm:hidden">Expira em</span>
                        <CountdownTimer />
                    </div>
                </div>
            </div>

            {/* White header */}
            <header className="w-full bg-white border-b border-gray-200">
                <div className="max-w-[1100px] mx-auto px-4 h-[60px] flex items-center justify-between">

                    {/* Logo */}
                    <div className="flex items-center gap-2">
                        <svg width="30" height="30" viewBox="0 0 36 36" fill="none">
                            <rect width="36" height="36" rx="6" fill="#D9383A" />
                            <path d="M10 8L10 28L26 28L26 23L15.5 23L15.5 8L10 8Z" fill="white" />
                        </svg>
                        <div className="flex flex-col leading-tight">
                            <span className="text-[14px] font-bold text-gray-900">Lever</span>
                            <span className="text-[10px] text-gray-400 font-medium">Checkout Seguro</span>
                        </div>
                    </div>

                    {/* Badges */}
                    <div className="flex items-center gap-4">
                        <div className="hidden sm:flex items-center gap-1 text-[11px] text-gray-400 font-medium">
                            <Lock className="w-3 h-3" />
                            <span>SSL</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#15803D] bg-[#DCFCE7] px-3 py-1 rounded-full">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Compra 100% Segura</span>
                        </div>
                    </div>

                </div>
            </header>
        </div>
    );
}
