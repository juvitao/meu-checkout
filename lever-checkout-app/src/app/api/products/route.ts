import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase";
import type { ApiResponse } from "@/lib/types";

export async function GET(): Promise<NextResponse<ApiResponse>> {
    try {
        const supabase = getSupabaseServerClient();
        const { data, error } = await supabase
            .from("products")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 });
        return NextResponse.json({ success: true, data });
    } catch (error) {
        return NextResponse.json({ success: false, error: "Failed to list products" }, { status: 500 });
    }
}

export async function POST(request: NextRequest): Promise<NextResponse<ApiResponse>> {
    try {
        const body = await request.json();
        const supabase = getSupabaseServerClient();

        const { data, error } = await supabase
            .from("products")
            .insert({
                name: body.name,
                description: body.description ?? null,
                sku: body.sku,
                price: body.price,
                original_price: body.original_price ?? null,
                stock: body.stock ?? 0,
                active: body.active ?? true,
            })
            .select()
            .single();

        if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 });
        return NextResponse.json({ success: true, data }, { status: 201 });
    } catch (error) {
        return NextResponse.json({ success: false, error: "Failed to create product" }, { status: 500 });
    }
}
