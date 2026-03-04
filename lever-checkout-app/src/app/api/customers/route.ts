import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase";
import type { ApiResponse } from "@/lib/types";

/*
 * POST /api/customers
 * Creates or finds an existing customer by email.
 */
export async function POST(request: NextRequest): Promise<NextResponse<ApiResponse>> {
    try {
        const body = await request.json();

        if (!body.email || !body.name) {
            return NextResponse.json(
                { success: false, error: "Email and name are required" },
                { status: 400 }
            );
        }

        const supabase = getSupabaseServerClient();

        // Try to find existing customer by email
        const { data: existing } = await supabase
            .from("customers")
            .select("*")
            .eq("email", body.email.toLowerCase().trim())
            .single();

        if (existing) {
            // Update existing customer with new data
            const { data: updated, error } = await supabase
                .from("customers")
                .update({
                    name: body.name,
                    phone: body.phone ?? existing.phone,
                    cpf_cnpj: body.cpf_cnpj ?? existing.cpf_cnpj,
                    address_cep: body.address_cep ?? existing.address_cep,
                    address_street: body.address_street ?? existing.address_street,
                    address_number: body.address_number ?? existing.address_number,
                    address_complement: body.address_complement ?? existing.address_complement,
                    address_neighborhood: body.address_neighborhood ?? existing.address_neighborhood,
                    address_city: body.address_city ?? existing.address_city,
                    address_state: body.address_state ?? existing.address_state,
                })
                .eq("id", existing.id)
                .select()
                .single();

            if (error) {
                return NextResponse.json({ success: false, error: error.message }, { status: 500 });
            }

            return NextResponse.json({ success: true, data: updated });
        }

        // Create new customer
        const { data, error } = await supabase
            .from("customers")
            .insert({
                email: body.email.toLowerCase().trim(),
                name: body.name,
                phone: body.phone ?? null,
                cpf_cnpj: body.cpf_cnpj ?? null,
                address_cep: body.address_cep ?? null,
                address_street: body.address_street ?? null,
                address_number: body.address_number ?? null,
                address_complement: body.address_complement ?? null,
                address_neighborhood: body.address_neighborhood ?? null,
                address_city: body.address_city ?? null,
                address_state: body.address_state ?? null,
            })
            .select()
            .single();

        if (error) {
            return NextResponse.json({ success: false, error: error.message }, { status: 500 });
        }

        return NextResponse.json({ success: true, data }, { status: 201 });
    } catch (error) {
        console.error("[Customers API] Error:", error);
        return NextResponse.json(
            { success: false, error: "Failed to create customer" },
            { status: 500 }
        );
    }
}
