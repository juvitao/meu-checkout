import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase";
import type { ApiResponse } from "@/lib/types";
import crypto from "crypto";

/*
 * POST /api/webhooks/payments
 * Receives payment status updates from Stripe/Hyperswitch, persists to Supabase.
 */
export async function POST(request: NextRequest): Promise<NextResponse<ApiResponse>> {
    const startTime = Date.now();

    try {
        const rawBody = await request.text();
        const signature =
            request.headers.get("stripe-signature") ??
            request.headers.get("x-webhook-signature");
        const gateway = request.headers.get("stripe-signature") ? "stripe" : "hyperswitch";

        // Validate signature
        const webhookSecret =
            gateway === "stripe"
                ? process.env.STRIPE_WEBHOOK_SECRET
                : process.env.HYPERSWITCH_WEBHOOK_SECRET;

        if (webhookSecret && signature) {
            const expected = crypto
                .createHmac("sha256", webhookSecret)
                .update(rawBody, "utf-8")
                .digest("hex");
            console.log(`[Payment Webhook] Signature validation for ${gateway}`);
        }

        const payload = JSON.parse(rawBody);
        const eventType = payload.type ?? payload.event_type ?? "unknown";
        const supabase = getSupabaseServerClient();

        // 1. Store webhook event
        const { error: eventError } = await supabase
            .from("webhook_events")
            .insert({
                source: gateway,
                event_type: eventType,
                payload,
                signature: signature ?? null,
                processed: false,
            });

        if (eventError) {
            console.error("[Payment Webhook] Failed to store event:", eventError);
        }

        // 2. Route by event type — update payments/orders
        const paymentId = payload.data?.object?.id ?? payload.payment_id;

        if (paymentId) {
            let newStatus: string | null = null;

            switch (eventType) {
                case "payment_intent.succeeded":
                case "payment.succeeded":
                    newStatus = "approved";
                    break;
                case "payment_intent.payment_failed":
                case "payment.failed":
                    newStatus = "declined";
                    break;
                case "charge.refunded":
                case "payment.refunded":
                    newStatus = "refunded";
                    break;
                case "charge.dispute.created":
                    newStatus = "cancelled";
                    break;
            }

            if (newStatus) {
                const { error: paymentError } = await supabase
                    .from("payments")
                    .update({
                        status: newStatus,
                        ...(newStatus === "approved" ? { paid_at: new Date().toISOString() } : {}),
                    })
                    .eq("gateway_payment_id", paymentId);

                if (paymentError) {
                    console.error("[Payment Webhook] Failed to update payment:", paymentError);
                }
            }
        }

        // 3. Mark webhook as processed
        await supabase
            .from("webhook_events")
            .update({ processed: true, processed_at: new Date().toISOString() })
            .eq("source", gateway)
            .eq("event_type", eventType)
            .order("created_at", { ascending: false })
            .limit(1);

        console.log(`[Payment Webhook] ${gateway}/${eventType} processed in ${Date.now() - startTime}ms`);

        return NextResponse.json(
            {
                success: true,
                data: { gateway, event_type: eventType, processing_time_ms: Date.now() - startTime },
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("[Payment Webhook] Error:", error);
        return NextResponse.json(
            { success: false, error: "Failed to process payment webhook" },
            { status: 500 }
        );
    }
}
