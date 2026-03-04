import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase";
import type { ApiResponse } from "@/lib/types";

/*
 * POST /api/checkout/sessions
 * Creates a new checkout session in Supabase.
 */
export async function POST(request: NextRequest): Promise<NextResponse<ApiResponse>> {
    try {
        const body = await request.json();

        if (!body.items || body.items.length === 0) {
            return NextResponse.json(
                { success: false, error: "At least one item is required" },
                { status: 400 }
            );
        }

        const supabase = getSupabaseServerClient();

        // Calculate totals from items
        const subtotal = body.items.reduce(
            (acc: number, item: { quantity: number; unit_price?: number }) =>
                acc + (item.unit_price ?? 297) * (item.quantity ?? 1),
            0
        );
        const shippingCost = body.shipping_cost ?? 18.9;

        const sessionData = {
            status: "pending",
            items_data: body.items,
            bumps_data: body.bumps ?? [],
            subtotal,
            discount: body.discount ?? 0,
            shipping_cost: shippingCost,
            total: subtotal - (body.discount ?? 0) + shippingCost,
            payment_method: body.payment_method ?? null,
            coupon_code: body.coupon_code ?? null,
            shipping_method: body.shipping_method ?? null,
            source: body.source ?? "manual",
            source_order_id: body.source_order_id ?? null,
            utm_source: body.utm_source ?? null,
            utm_medium: body.utm_medium ?? null,
            utm_campaign: body.utm_campaign ?? null,
            ip_address: request.headers.get("x-forwarded-for") ?? request.headers.get("x-real-ip"),
            user_agent: request.headers.get("user-agent"),
            expires_at: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
        };

        const { data, error } = await supabase
            .from("checkout_sessions")
            .insert(sessionData)
            .select()
            .single();

        if (error) {
            console.error("[Sessions API] Supabase insert error:", error);
            return NextResponse.json(
                { success: false, error: error.message },
                { status: 500 }
            );
        }

        console.log("[Sessions API] Created session:", data.id);

        return NextResponse.json(
            { success: true, data },
            { status: 201 }
        );
    } catch (error) {
        console.error("[Sessions API] Error:", error);
        return NextResponse.json(
            { success: false, error: "Failed to create checkout session" },
            { status: 500 }
        );
    }
}

/*
 * GET /api/checkout/sessions
 * Lists all sessions (admin).
 */
export async function GET(): Promise<NextResponse<ApiResponse>> {
    try {
        const supabase = getSupabaseServerClient();

        const { data, error } = await supabase
            .from("checkout_sessions")
            .select("*")
            .order("created_at", { ascending: false })
            .limit(50);

        if (error) {
            return NextResponse.json(
                { success: false, error: error.message },
                { status: 500 }
            );
        }

        return NextResponse.json({ success: true, data });
    } catch (error) {
        console.error("[Sessions API] Error:", error);
        return NextResponse.json(
            { success: false, error: "Failed to list sessions" },
            { status: 500 }
        );
    }
}
