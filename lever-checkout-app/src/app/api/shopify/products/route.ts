/* ─── Lever Checkout — Shopify Products Sync ───
 * Fetches products from a connected Shopify store via Admin API.
 *
 * GET /api/shopify/products
 * Headers: Authorization: Bearer <user_token>
 *
 * Returns the merchant's Shopify product catalog.
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

function getAuthenticatedClient(token: string) {
    return createClient(supabaseUrl, supabaseAnonKey, {
        global: { headers: { Authorization: `Bearer ${token}` } },
        auth: { persistSession: false, autoRefreshToken: false },
    });
}

export async function GET(req: NextRequest) {
    try {
        // Authenticate merchant
        const auth = req.headers.get("authorization");
        const token = auth?.startsWith("Bearer ") ? auth.slice(7) : null;
        if (!token) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

        const supabase = getAuthenticatedClient(token);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return NextResponse.json({ error: "Token inválido" }, { status: 401 });

        // Get merchant's Shopify credentials
        const { data: integration } = await supabase
            .from("merchant_integrations")
            .select("shopify_store_url, shopify_access_token")
            .eq("user_id", user.id)
            .single();

        if (!integration?.shopify_store_url || !integration?.shopify_access_token) {
            return NextResponse.json(
                { error: "Shopify não conectado. Vá em Configurações." },
                { status: 400 }
            );
        }

        // Fetch products from Shopify Admin API
        const cleanUrl = integration.shopify_store_url.replace(/\/$/, "").replace(/^https?:\/\//, "");

        const shopifyRes = await fetch(
            `https://${cleanUrl}/admin/api/2024-01/products.json?limit=50&status=active`,
            {
                headers: {
                    "X-Shopify-Access-Token": integration.shopify_access_token,
                },
            }
        );

        if (!shopifyRes.ok) {
            const errText = await shopifyRes.text();
            return NextResponse.json(
                { error: `Shopify API ${shopifyRes.status}: ${errText}` },
                { status: shopifyRes.status }
            );
        }

        const shopifyData = await shopifyRes.json();

        // Transform to a simplified format
        const products = shopifyData.products.map((p: any) => ({
            id: p.id,
            title: p.title,
            description: p.body_html?.replace(/<[^>]*>/g, "") || "",
            vendor: p.vendor,
            product_type: p.product_type,
            image_url: p.image?.src || p.images?.[0]?.src || null,
            variants: p.variants.map((v: any) => ({
                id: v.id,
                title: v.title,
                price: parseFloat(v.price),
                sku: v.sku,
                inventory_quantity: v.inventory_quantity,
            })),
            tags: p.tags,
            status: p.status,
        }));

        return NextResponse.json({ products, total: products.length });

    } catch (err: any) {
        return NextResponse.json(
            { error: err.message || "Erro ao buscar produtos" },
            { status: 500 }
        );
    }
}
