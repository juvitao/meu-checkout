"use client";

import CheckoutHeader from "@/components/ui/checkout-header";
import CheckoutFlow from "@/components/ui/checkout-flow";

export default function CheckoutPage() {
    return (
        <div className="min-h-screen bg-gray-100">
            <CheckoutHeader />
            <main className="py-8">
                <CheckoutFlow />
            </main>
            <footer className="mt-6 pb-8">
                <div className="max-w-[1100px] mx-auto px-4 pt-6 border-t border-gray-200">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                            <svg width="18" height="18" viewBox="0 0 36 36" fill="none">
                                <rect width="36" height="36" rx="6" fill="#D9383A" />
                                <path d="M10 8L10 28L26 28L26 23L15.5 23L15.5 8L10 8Z" fill="white" />
                            </svg>
                            <span className="text-[12px] text-gray-500">© 2026 Lever Checkout</span>
                        </div>
                        <div className="flex items-center gap-5 text-[12px] text-gray-400">
                            <span className="hover:text-gray-700 cursor-pointer transition-colors">Termos de Uso</span>
                            <span className="hover:text-gray-700 cursor-pointer transition-colors">Privacidade</span>
                            <span className="hover:text-gray-700 cursor-pointer transition-colors">Contato</span>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
