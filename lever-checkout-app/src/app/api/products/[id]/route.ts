import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase";
import type { ApiResponse } from "@/lib/types";

export async function GET(
    _request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse<ApiResponse>> {
    try {
        const { id } = await params;
        const supabase = getSupabaseServerClient();
        const { data, error } = await supabase.from("products").select("*").eq("id", id).single();
        if (error) return NextResponse.json({ success: false, error: error.message }, { status: 404 });
        return NextResponse.json({ success: true, data });
    } catch (error) {
        return NextResponse.json({ success: false, error: "Failed to fetch product" }, { status: 500 });
    }
}

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse<ApiResponse>> {
    try {
        const { id } = await params;
        const body = await request.json();
        const supabase = getSupabaseServerClient();

        const updateData: Record<string, unknown> = {};
        if (body.name !== undefined) updateData.name = body.name;
        if (body.description !== undefined) updateData.description = body.description;
        if (body.sku !== undefined) updateData.sku = body.sku;
        if (body.price !== undefined) updateData.price = body.price;
        if (body.original_price !== undefined) updateData.original_price = body.original_price;
        if (body.stock !== undefined) updateData.stock = body.stock;
        if (body.active !== undefined) updateData.active = body.active;

        const { data, error } = await supabase.from("products").update(updateData).eq("id", id).select().single();
        if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 });
        return NextResponse.json({ success: true, data });
    } catch (error) {
        return NextResponse.json({ success: false, error: "Failed to update product" }, { status: 500 });
    }
}

export async function DELETE(
    _request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse<ApiResponse>> {
    try {
        const { id } = await params;
        const supabase = getSupabaseServerClient();
        const { error } = await supabase.from("products").delete().eq("id", id);
        if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 });
        return NextResponse.json({ success: true, data: { deleted: id } });
    } catch (error) {
        return NextResponse.json({ success: false, error: "Failed to delete product" }, { status: 500 });
    }
}
