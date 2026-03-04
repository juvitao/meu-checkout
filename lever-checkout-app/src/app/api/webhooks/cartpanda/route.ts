import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase";
import type { ApiResponse } from "@/lib/types";
import crypto from "crypto";

/*
 * POST /api/webhooks/cartpanda
 * Receives order events from CartPanda, validates HMAC, persists to Supabase.
 */
export async function POST(request: NextRequest): Promise<NextResponse<ApiResponse>> {
    const startTime = Date.now();

    try {
        const rawBody = await request.text();
        const signature = request.headers.get("x-cartpanda-hmac-sha256");
        const webhookSecret = process.env.CARTPANDA_WEBHOOK_SECRET;

        // Validate HMAC
        if (webhookSecret && signature) {
            const expected = crypto
                .createHmac("sha256", webhookSecret)
                .update(rawBody, "utf-8")
                .digest("hex");

            if (signature !== expected) {
                console.warn("[CartPanda Webhook] Invalid HMAC signature");
                return NextResponse.json(
                    { success: false, error: "Invalid signature" },
                    { status: 401 }
                );
            }
        }

        const payload = JSON.parse(rawBody);
        const eventType = payload.event ?? payload.type ?? "unknown";
        const supabase = getSupabaseServerClient();

        // 1. Store webhook event
        const { error: eventError } = await supabase
            .from("webhook_events")
            .insert({
                source: "cartpanda",
                event_type: eventType,
                payload,
                signature: signature ?? null,
                processed: false,
            });

        if (eventError) {
            console.error("[CartPanda Webhook] Failed to store event:", eventError);
        }

        // 2. If order created/paid, create a checkout session
        if (eventType === "order.created" || eventType === "order.paid") {
            const { error: sessionError } = await supabase
                .from("checkout_sessions")
                .insert({
                    status: eventType === "order.paid" ? "completed" : "pending",
                    items_data: payload.items ?? payload.line_items ?? [],
                    subtotal: payload.subtotal ?? payload.total ?? 0,
                    total: payload.total ?? 0,
                    shipping_cost: payload.shipping_cost ?? 0,
                    source: "cartpanda",
                    source_order_id: String(payload.order_id ?? payload.id ?? ""),
                    expires_at: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
                });

            if (sessionError) {
                console.error("[CartPanda Webhook] Failed to create session:", sessionError);
            }
        }

        console.log(`[CartPanda Webhook] Processed ${eventType} in ${Date.now() - startTime}ms`);

        return NextResponse.json(
            {
                success: true,
                data: { event_type: eventType, processing_time_ms: Date.now() - startTime },
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("[CartPanda Webhook] Error:", error);
        return NextResponse.json(
            { success: false, error: "Failed to process webhook" },
            { status: 500 }
        );
    }
}
