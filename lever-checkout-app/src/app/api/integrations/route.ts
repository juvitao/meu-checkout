/* ─── Lever Checkout — Integrations API ─── */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

/**
 * Creates a Supabase client using the user's Bearer token
 * so that RLS policies (auth.uid() = user_id) are enforced.
 */
function getAuthenticatedClient(token: string) {
    return createClient(supabaseUrl, supabaseAnonKey, {
        global: { headers: { Authorization: `Bearer ${token}` } },
        auth: { persistSession: false, autoRefreshToken: false },
    });
}

function extractToken(req: NextRequest): string | null {
    const auth = req.headers.get("authorization");
    if (auth?.startsWith("Bearer ")) return auth.slice(7);
    return null;
}

// GET — Fetch the logged-in merchant's integrations
export async function GET(req: NextRequest) {
    const token = extractToken(req);
    if (!token) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

    const supabase = getAuthenticatedClient(token);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Token inválido" }, { status: 401 });

    const { data, error } = await supabase
        .from("merchant_integrations")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ data });
}

// POST — Create or update merchant integrations (upsert)
export async function POST(req: NextRequest) {
    const token = extractToken(req);
    if (!token) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

    const supabase = getAuthenticatedClient(token);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Token inválido" }, { status: 401 });

    const body = await req.json();

    const payload = {
        user_id: user.id,
        shopify_store_url: body.shopify_store_url ?? null,
        shopify_access_token: body.shopify_access_token ?? null,
        cartpanda_public_key: body.cartpanda_public_key ?? null,
        cartpanda_secret_key: body.cartpanda_secret_key ?? null,
        stripe_secret_key: body.stripe_secret_key ?? null,
        stripe_webhook_secret: body.stripe_webhook_secret ?? null,
        preferred_gateway: body.preferred_gateway ?? "cartpanda",
    };

    const { data, error } = await supabase
        .from("merchant_integrations")
        .upsert(payload, { onConflict: "user_id" })
        .select()
        .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ data });
}
