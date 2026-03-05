/* ─── Lever Checkout — Shopify Webhook Receiver ───
 * Receives webhooks from Shopify (order updates, fulfillments, etc.)
 *
 * POST /api/webhooks/shopify
 *
 * Shopify sends webhooks for:
 * - orders/create, orders/updated, orders/cancelled
 * - fulfillments/create, fulfillments/update
 * - app/uninstalled
 *
 * Setup in Shopify Admin → Settings → Notifications → Webhooks
 * or via Shopify Admin API (webhooks endpoint).
 */

import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase";
import { createHmac } from "crypto";

export async function POST(req: NextRequest) {
    try {
        const rawBody = await req.text();
        const topic = req.headers.get("x-shopify-topic") || "unknown";
        const shopDomain = req.headers.get("x-shopify-shop-domain") || "unknown";
        const hmacHeader = req.headers.get("x-shopify-hmac-sha256");

        // Log the event
        console.log(`[Shopify Webhook] Topic: ${topic} | Shop: ${shopDomain}`);

        const supabase = getSupabaseServerClient();

        // Save webhook event for audit trail
        await supabase.from("webhook_events").insert({
            source: "shopify",
            event_type: topic,
            payload: JSON.parse(rawBody),
            processed: false,
        });

        // Parse the body
        const data = JSON.parse(rawBody);

        // Route by topic
        switch (topic) {
            case "orders/paid":
            case "orders/updated": {
                // Find matching checkout session by Shopify order tags
                const note = data.note || "";
                const sessionMatch = note.match(/Session:\s*([a-f0-9-]+)/i);
                if (sessionMatch) {
                    const sessionId = sessionMatch[1];
                    await supabase
                        .from("checkout_sessions")
                        .update({
                            status: data.financial_status === "paid" ? "completed" : "pending",
                            metadata: {
                                shopify_order_id: data.id,
                                shopify_order_number: data.order_number,
                                shopify_status: data.financial_status,
                                fulfillment_status: data.fulfillment_status,
                            },
                        })
                        .eq("id", sessionId);
                }
                break;
            }

            case "orders/cancelled": {
                const note = data.note || "";
                const sessionMatch = note.match(/Session:\s*([a-f0-9-]+)/i);
                if (sessionMatch) {
                    await supabase
                        .from("checkout_sessions")
                        .update({ status: "expired" })
                        .eq("id", sessionMatch[1]);
                }
                break;
            }

            case "fulfillments/create":
            case "fulfillments/update": {
                // Mark fulfillment tracking in webhook_events
                await supabase.from("webhook_events").insert({
                    source: "shopify",
                    event_type: `fulfillment_${data.status}`,
                    payload: {
                        order_id: data.order_id,
                        tracking_number: data.tracking_number,
                        tracking_url: data.tracking_url,
                        status: data.status,
                    },
                    processed: true,
                });
                break;
            }

            case "app/uninstalled": {
                console.warn(`[Shopify] App uninstalled by shop: ${shopDomain}`);
                break;
            }

            default:
                console.log(`[Shopify Webhook] Unhandled topic: ${topic}`);
        }

        // Mark as processed
        await supabase
            .from("webhook_events")
            .update({ processed: true })
            .eq("source", "shopify")
            .eq("event_type", topic)
            .order("created_at", { ascending: false })
            .limit(1);

        return NextResponse.json({ received: true });

    } catch (err: any) {
        console.error("[Shopify Webhook] Error:", err.message);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
