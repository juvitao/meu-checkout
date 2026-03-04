/* ─── Lever Checkout — Shopify Cart Sync ───
 * Receives cart data from a Shopify storefront and creates
 * a checkout session in Lever, returning the redirect URL.
 *
 * POST /api/shopify/cart-sync
 * Body: { store_url, items: [{ title, price, quantity, image_url?, variant_id? }] }
 * Returns: { checkout_url: "https://lever.../checkout/{session_id}" }
 */

import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { store_url, items } = body;

        if (!store_url || !items || !Array.isArray(items) || items.length === 0) {
            return NextResponse.json(
                { error: "store_url e items[] são obrigatórios" },
                { status: 400 }
            );
        }

        const supabase = getSupabaseServerClient();

        // Calculate totals
        const subtotal = items.reduce(
            (sum: number, item: any) => sum + (item.price * (item.quantity || 1)),
            0
        );

        // Create checkout session with cart data
        const { data: session, error: sessionError } = await supabase
            .from("checkout_sessions")
            .insert({
                status: "pending",
                total_amount: subtotal,
                currency: "BRL",
                metadata: {
                    source: "shopify",
                    store_url,
                    items: items.map((item: any) => ({
                        title: item.title,
                        price: item.price,
                        quantity: item.quantity || 1,
                        image_url: item.image_url || null,
                        variant_id: item.variant_id || null,
                        sku: item.sku || null,
                    })),
                },
            })
            .select()
            .single();

        if (sessionError) {
            return NextResponse.json({ error: sessionError.message }, { status: 500 });
        }

        // Build the checkout URL
        const origin = req.headers.get("origin")
            || req.headers.get("referer")
            || process.env.NEXT_PUBLIC_APP_URL
            || "https://meu-checkout-nine.vercel.app";

        const checkoutUrl = `${origin}/checkout/${session.id}`;

        return NextResponse.json({
            success: true,
            session_id: session.id,
            checkout_url: checkoutUrl,
        });

    } catch (err: any) {
        return NextResponse.json(
            { error: err.message || "Erro interno" },
            { status: 500 }
        );
    }
}
