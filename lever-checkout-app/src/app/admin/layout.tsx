"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { getAuthClient, signOut } from "@/lib/auth";
import {
    LayoutDashboard, ShoppingBag, Package, Settings,
    LogOut, ChevronRight, Loader2,
} from "lucide-react";

const navItems = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/orders", label: "Pedidos", icon: ShoppingBag },
    { href: "/admin/products", label: "Produtos", icon: Package },
    { href: "/admin/settings", label: "Configurações", icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();
    const [checking, setChecking] = useState(true);
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        const supabase = getAuthClient();
        supabase.auth.getSession().then(({ data }) => {
            if (!data.session) {
                router.replace("/login?redirect=" + pathname);
            } else {
                setUser(data.session.user);
                setChecking(false);
            }
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (!session) {
                router.replace("/login");
            } else {
                setUser(session.user);
            }
        });

        return () => subscription.unsubscribe();
    }, [router, pathname]);

    const handleLogout = async () => {
        await signOut();
        router.push("/login");
    };

    if (checking) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="flex items-center gap-3 text-gray-400">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span className="text-sm font-medium">Verificando acesso...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Sidebar */}
            <aside className="w-60 bg-white border-r border-gray-200 flex flex-col flex-shrink-0">
                <div className="h-16 flex items-center gap-2.5 px-5 border-b border-gray-100">
                    <div className="w-8 h-8 bg-[#D9383A] rounded-lg flex items-center justify-center">
                        <span className="text-white text-sm font-black">L</span>
                    </div>
                    <div>
                        <p className="text-sm font-bold text-gray-900 leading-tight">Lever</p>
                        <p className="text-[10px] text-gray-400 font-medium">Checkout Admin</p>
                    </div>
                </div>

                <nav className="flex-1 p-3 space-y-1">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href ||
                            (item.href !== "/admin" && pathname.startsWith(item.href));
                        const Icon = item.icon;
                        return (
                            <button
                                key={item.href}
                                onClick={() => router.push(item.href)}
                                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${isActive
                                        ? "bg-[#fef2f2] text-[#D9383A]"
                                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                                    }`}
                            >
                                <Icon className="w-4 h-4 flex-shrink-0" />
                                <span className="flex-1 text-left">{item.label}</span>
                                {isActive && <ChevronRight className="w-3.5 h-3.5" />}
                            </button>
                        );
                    })}
                </nav>

                {/* User + Logout */}
                <div className="p-3 border-t border-gray-100 space-y-2">
                    {user && (
                        <div className="px-3 py-2">
                            <p className="text-[11px] text-gray-400 truncate">{user.email}</p>
                        </div>
                    )}
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-500 hover:bg-red-50 hover:text-red-600 transition-all cursor-pointer"
                    >
                        <LogOut className="w-4 h-4" />
                        Sair
                    </button>
                </div>
            </aside>

            <main className="flex-1 overflow-auto">
                <div className="p-6 max-w-7xl mx-auto">{children}</div>
            </main>
        </div>
    );
}
