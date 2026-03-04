"use client";

import { useParams } from "next/navigation";
import { CheckCircle2, Package, ArrowRight, Home } from "lucide-react";

export default function SuccessPage() {
    const params = useParams();
    const sessionId = params.session_id as string;

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">
            <div className="w-full max-w-lg text-center">
                {/* Success animation */}
                <div className="mb-6">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4 animate-bounce">
                        <CheckCircle2 className="w-10 h-10 text-green-600" />
                    </div>
                </div>

                <h1 className="text-2xl font-bold text-gray-900 mb-2">Pedido Confirmado! 🎉</h1>
                <p className="text-sm text-gray-500 mb-8">
                    Obrigado pela sua compra. Você receberá um e-mail com os detalhes.
                </p>

                {/* Order info card */}
                <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 mb-6 text-left">
                    <div className="flex items-center gap-3 mb-4">
                        <Package className="w-5 h-5 text-gray-400" />
                        <div>
                            <p className="text-[11px] font-semibold text-gray-500 uppercase">ID do Pedido</p>
                            <p className="text-sm font-mono font-bold text-gray-900">{sessionId}</p>
                        </div>
                    </div>

                    <div className="space-y-3 pt-4 border-t border-gray-100">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                                <CheckCircle2 className="w-4 h-4 text-green-600" />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-gray-900">Pedido recebido</p>
                                <p className="text-[11px] text-gray-500">Estamos processando seu pagamento</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                                <span className="text-[12px] font-bold text-gray-400">2</span>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-400">Pagamento confirmado</p>
                                <p className="text-[11px] text-gray-400">Aguardando confirmação</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                                <span className="text-[12px] font-bold text-gray-400">3</span>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-400">Enviado</p>
                                <p className="text-[11px] text-gray-400">Código de rastreio será enviado por e-mail</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex gap-3 justify-center">
                    <a href="/"
                        className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-200 text-sm font-semibold text-gray-700 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
                        <Home className="w-4 h-4" /> Página Inicial
                    </a>
                </div>

                <p className="text-[12px] text-gray-400 mt-8">
                    Dúvidas? Entre em contato pelo WhatsApp
                </p>
            </div>
        </div>
    );
}
