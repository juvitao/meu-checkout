import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase";
import type { ApiResponse } from "@/lib/types";

/*
 * GET /api/checkout/sessions/[id]
 * Retrieves a checkout session by ID from Supabase.
 */
export async function GET(
    _request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse<ApiResponse>> {
    try {
        const { id } = await params;
        const supabase = getSupabaseServerClient();

        const { data, error } = await supabase
            .from("checkout_sessions")
            .select("*, customers(*)")
            .eq("id", id)
            .single();

        if (error) {
            console.error("[Sessions API] Supabase fetch error:", error);
            return NextResponse.json(
                { success: false, error: error.message },
                { status: error.code === "PGRST116" ? 404 : 500 }
            );
        }

        return NextResponse.json({ success: true, data });
    } catch (error) {
        console.error("[Sessions API] Error:", error);
        return NextResponse.json(
            { success: false, error: "Failed to fetch session" },
            { status: 500 }
        );
    }
}

/*
 * PATCH /api/checkout/sessions/[id]
 * Updates a checkout session (address, payment method, coupon, etc.)
 */
export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse<ApiResponse>> {
    try {
        const { id } = await params;
        const body = await request.json();
        const supabase = getSupabaseServerClient();

        // Build update object only with provided fields
        const updateData: Record<string, unknown> = {};
        if (body.status) updateData.status = body.status;
        if (body.customer_id) updateData.customer_id = body.customer_id;
        if (body.payment_method) updateData.payment_method = body.payment_method;
        if (body.coupon_code !== undefined) updateData.coupon_code = body.coupon_code;
        if (body.shipping_method) updateData.shipping_method = body.shipping_method;
        if (body.shipping_cost !== undefined) updateData.shipping_cost = body.shipping_cost;
        if (body.discount !== undefined) updateData.discount = body.discount;
        if (body.total !== undefined) updateData.total = body.total;

        const { data, error } = await supabase
            .from("checkout_sessions")
            .update(updateData)
            .eq("id", id)
            .select()
            .single();

        if (error) {
            console.error("[Sessions API] Supabase update error:", error);
            return NextResponse.json(
                { success: false, error: error.message },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            data,
            message: "Session updated successfully",
        });
    } catch (error) {
        console.error("[Sessions API] Error:", error);
        return NextResponse.json(
            { success: false, error: "Failed to update session" },
            { status: 500 }
        );
    }
}
