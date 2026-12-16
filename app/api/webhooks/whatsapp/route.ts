import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createServiceSupabaseClient } from "../../../../lib/reviews-server";

type WhatsAppWebhookPayload = {
  entry?: Array<{
    changes?: Array<{
      value?: {
        statuses?: Array<{
          id?: string;
          status?: string;
          errors?: Array<{ code?: number; title?: string }>;
        }>;
      };
    }>;
  }>;
};

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return (
    leftBuffer.length === rightBuffer.length &&
    timingSafeEqual(leftBuffer, rightBuffer)
  );
}

export async function GET(request: NextRequest) {
  const verifyToken = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN;
  if (!verifyToken) {
    return NextResponse.json(
      { error: "WhatsApp webhook verification is not configured." },
      { status: 503 },
    );
  }

  const mode = request.nextUrl.searchParams.get("hub.mode");
  const token = request.nextUrl.searchParams.get("hub.verify_token") ?? "";
  const challenge = request.nextUrl.searchParams.get("hub.challenge");

  if (mode !== "subscribe" || !challenge || !safeEqual(token, verifyToken)) {
    return new Response("Forbidden", { status: 403 });
  }

  return new Response(challenge, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

export async function POST(request: NextRequest) {
  const appSecret = process.env.WHATSAPP_APP_SECRET;
  if (!appSecret) {
    return NextResponse.json(
      { error: "WhatsApp webhook signature verification is not configured." },
      { status: 503 },
    );
  }

  const rawBody = await request.text();
  if (rawBody.length > 1_000_000) {
    return NextResponse.json({ error: "Webhook payload is too large." }, { status: 413 });
  }

  const signature = request.headers.get("x-hub-signature-256") ?? "";
  const expectedSignature = `sha256=${createHmac("sha256", appSecret)
    .update(rawBody)
    .digest("hex")}`;
  if (!safeEqual(signature, expectedSignature)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  let payload: WhatsAppWebhookPayload;
  try {
    payload = JSON.parse(rawBody) as WhatsAppWebhookPayload;
  } catch {
    return NextResponse.json({ error: "Invalid webhook payload." }, { status: 400 });
  }

  const statuses =
    payload.entry?.flatMap((entry) =>
      entry.changes?.flatMap((change) => change.value?.statuses ?? []) ?? [],
    ) ?? [];
  const client = createServiceSupabaseClient();
  if (!client) {
    console.error("Cannot process WhatsApp status webhook: Supabase is not configured.");
    return NextResponse.json({ error: "Webhook processing is unavailable." }, { status: 503 });
  }

  for (const status of statuses) {
    if (!status.id || (status.status !== "delivered" && status.status !== "failed")) {
      continue;
    }

    const failed = status.status === "failed";
    const providerError = status.errors?.[0];
    const { data, error } = await client
      .from("booking_whatsapp_notifications")
      .update({
        status: failed ? "delivery_failed" : "delivered",
        delivered_at: failed ? null : new Date().toISOString(),
        provider_error_code: failed && providerError?.code
          ? String(providerError.code)
          : null,
        provider_error_summary: failed
          ? (providerError?.title ?? "Meta reported message delivery failure.").slice(0, 500)
          : null,
        updated_at: new Date().toISOString(),
      })
      .eq("provider_message_id", status.id)
      .in("status", ["sending", "accepted"])
      .select("booking_reference")
      .maybeSingle();

    if (error) {
      console.error("Could not record WhatsApp delivery status:", error.message);
    } else if (failed && data) {
      console.error(
        `WhatsApp delivery failed for ${data.booking_reference}: ${providerError?.code ?? "unknown provider error"}.`,
      );
    }
  }

  return NextResponse.json({ received: true });
}
