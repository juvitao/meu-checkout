"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { getAuthClient, signOut } from "@/lib/auth";
import {
    LayoutDashboard, ShoppingBag, Package, Settings,
    LogOut, ChevronRight, Loader2, Menu, X, BookOpen,
} from "lucide-react";

const navItems = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/orders", label: "Pedidos", icon: ShoppingBag },
    { href: "/admin/products", label: "Produtos", icon: Package },
    { href: "/admin/settings", label: "Configurações", icon: Settings },
    { href: "/admin/setup", label: "Guia de Setup", icon: BookOpen },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();
    const [checking, setChecking] = useState(true);
    const [user, setUser] = useState<any>(null);
    const [sidebarOpen, setSidebarOpen] = useState(false);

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

    // Close sidebar on route change (mobile)
    useEffect(() => { setSidebarOpen(false); }, [pathname]);

    const handleLogout = async () => {
        await signOut();
        router.push("/login");
    };

    const navigate = (href: string) => {
        router.push(href);
        setSidebarOpen(false);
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

    const SidebarContent = () => (
        <>
            <div className="h-16 flex items-center gap-2.5 px-5 border-b border-gray-100">
                <div className="w-8 h-8 bg-[#D9383A] rounded-lg flex items-center justify-center">
                    <span className="text-white text-sm font-black">L</span>
                </div>
                <div className="flex-1">
                    <p className="text-sm font-bold text-gray-900 leading-tight">Lever</p>
                    <p className="text-[10px] text-gray-400 font-medium">Checkout Admin</p>
                </div>
                {/* Close button on mobile */}
                <button onClick={() => setSidebarOpen(false)}
                    className="lg:hidden text-gray-400 hover:text-gray-600 cursor-pointer">
                    <X className="w-5 h-5" />
                </button>
            </div>

            <nav className="flex-1 p-3 space-y-1">
                {navItems.map((item) => {
                    const isActive = pathname === item.href ||
                        (item.href !== "/admin" && pathname.startsWith(item.href));
                    const Icon = item.icon;
                    return (
                        <button key={item.href} onClick={() => navigate(item.href)}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${isActive ? "bg-[#fef2f2] text-[#D9383A]" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                                }`}
                        >
                            <Icon className="w-4 h-4 flex-shrink-0" />
                            <span className="flex-1 text-left">{item.label}</span>
                            {isActive && <ChevronRight className="w-3.5 h-3.5" />}
                        </button>
                    );
                })}
            </nav>

            <div className="p-3 border-t border-gray-100 space-y-2">
                {user && (
                    <div className="px-3 py-2">
                        <p className="text-[11px] text-gray-400 truncate">{user.email}</p>
                    </div>
                )}
                <button onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-500 hover:bg-red-50 hover:text-red-600 transition-all cursor-pointer">
                    <LogOut className="w-4 h-4" /> Sair
                </button>
            </div>
        </>
    );

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Mobile overlay */}
            {sidebarOpen && (
                <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
            )}

            {/* Sidebar — desktop: fixed, mobile: slide-in overlay */}
            <aside className={`
                fixed inset-y-0 left-0 z-50 w-60 bg-white border-r border-gray-200 flex flex-col
                transform transition-transform duration-200 ease-in-out
                lg:relative lg:translate-x-0 lg:flex-shrink-0
                ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
            `}>
                <SidebarContent />
            </aside>

            {/* Main content */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Mobile top bar */}
                <div className="lg:hidden h-14 bg-white border-b border-gray-200 flex items-center px-4 gap-3">
                    <button onClick={() => setSidebarOpen(true)}
                        className="text-gray-600 hover:text-gray-900 cursor-pointer">
                        <Menu className="w-5 h-5" />
                    </button>
                    <div className="w-6 h-6 bg-[#D9383A] rounded flex items-center justify-center">
                        <span className="text-white text-[10px] font-black">L</span>
                    </div>
                    <span className="text-sm font-bold text-gray-900">Lever Admin</span>
                </div>

                <main className="flex-1 overflow-auto">
                    <div className="p-4 sm:p-6 max-w-7xl mx-auto">{children}</div>
                </main>
            </div>
        </div>
    );
}
