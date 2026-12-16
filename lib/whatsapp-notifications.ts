import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

type BookingNotificationDetails = {
  id: string;
  bookingReference: string;
  customerName: string;
  customerMobile: string;
  packageName: string;
  travelDate: string;
  adults: number;
  children: number;
  hotelLocation: string;
  totalAmountPaise: number;
  advanceAmountPaise: number;
  balanceAmountPaise: number;
  bookingStatus: string;
};

type WhatsAppConfiguration = {
  accessToken: string;
  phoneNumberId: string;
  adminPhoneNumber: string;
  templateName: string;
  templateLanguage: string;
  graphApiVersion: string;
};

type MetaResponse = {
  messages?: Array<{ id?: string }>;
  error?: {
    code?: number;
    type?: string;
    fbtrace_id?: string;
  };
};

function getWhatsAppConfiguration():
  | { configured: true; value: WhatsAppConfiguration }
  | { configured: false; missing: string[] } {
  const values = {
    WHATSAPP_ACCESS_TOKEN: process.env.WHATSAPP_ACCESS_TOKEN?.trim(),
    WHATSAPP_PHONE_NUMBER_ID: process.env.WHATSAPP_PHONE_NUMBER_ID?.trim(),
    WHATSAPP_ADMIN_PHONE_NUMBER:
      process.env.WHATSAPP_ADMIN_PHONE_NUMBER?.replace(/\D/g, ""),
    WHATSAPP_MESSAGE_TEMPLATE_NAME:
      process.env.WHATSAPP_MESSAGE_TEMPLATE_NAME?.trim(),
    WHATSAPP_TEMPLATE_LANGUAGE:
      process.env.WHATSAPP_TEMPLATE_LANGUAGE?.trim(),
    WHATSAPP_GRAPH_API_VERSION:
      process.env.WHATSAPP_GRAPH_API_VERSION?.trim(),
  };
  const missing = Object.entries(values)
    .filter(([, value]) => !value)
    .map(([name]) => name);

  if (missing.length > 0) return { configured: false, missing };

  if (!/^\d{8,15}$/.test(values.WHATSAPP_ADMIN_PHONE_NUMBER ?? "")) {
    return {
      configured: false,
      missing: ["WHATSAPP_ADMIN_PHONE_NUMBER (expected country code and digits)"],
    };
  }
  if (!/^[a-z0-9_]{1,512}$/.test(values.WHATSAPP_MESSAGE_TEMPLATE_NAME ?? "")) {
    return {
      configured: false,
      missing: ["WHATSAPP_MESSAGE_TEMPLATE_NAME (expected lowercase letters, digits, underscores)"],
    };
  }
  if (!/^v\d+\.\d+$/.test(values.WHATSAPP_GRAPH_API_VERSION ?? "")) {
    return {
      configured: false,
      missing: ["WHATSAPP_GRAPH_API_VERSION (expected a version such as vXX.X)"],
    };
  }

  return {
    configured: true,
    value: {
      accessToken: values.WHATSAPP_ACCESS_TOKEN!,
      phoneNumberId: values.WHATSAPP_PHONE_NUMBER_ID!,
      adminPhoneNumber: values.WHATSAPP_ADMIN_PHONE_NUMBER!,
      templateName: values.WHATSAPP_MESSAGE_TEMPLATE_NAME!,
      templateLanguage: values.WHATSAPP_TEMPLATE_LANGUAGE!,
      graphApiVersion: values.WHATSAPP_GRAPH_API_VERSION!,
    },
  };
}

function formatRupees(paise: number) {
  return `INR ${(paise / 100).toFixed(2)}`;
}

async function updateNotification(
  client: SupabaseClient,
  id: string,
  values: Record<string, string | number | null>,
) {
  const { error } = await client
    .from("booking_whatsapp_notifications")
    .update({ ...values, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("status", "sending");

  if (error) {
    console.error("Could not update WhatsApp booking notification:", error.message);
    return false;
  }
  return true;
}

export async function sendBookingWhatsAppNotification(
  client: SupabaseClient,
  booking: BookingNotificationDetails,
) {
  const configuration = getWhatsAppConfiguration();
  if (!configuration.configured) {
    console.error(
      `WhatsApp notification for ${booking.bookingReference} is pending; configure: ${configuration.missing.join(", ")}.`,
    );
    return;
  }

  const { data: notification, error: claimError } = await client
    .from("booking_whatsapp_notifications")
    .update({
      status: "sending",
      attempt_count: 1,
      attempted_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("booking_id", booking.id)
    .eq("status", "pending")
    .select("id")
    .maybeSingle();

  if (claimError) {
    console.error(
      `Could not claim WhatsApp notification for ${booking.bookingReference}:`,
      claimError.message,
    );
    return;
  }
  if (!notification) return;

  const config = configuration.value;
  const parameters = [
    booking.bookingReference,
    booking.customerName,
    booking.customerMobile,
    booking.packageName,
    booking.travelDate,
    String(booking.adults),
    String(booking.children),
    booking.hotelLocation,
    formatRupees(booking.totalAmountPaise),
    formatRupees(booking.advanceAmountPaise),
    formatRupees(booking.balanceAmountPaise),
    booking.bookingStatus,
  ];

  try {
    const response = await fetch(
      `https://graph.facebook.com/${config.graphApiVersion}/${config.phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${config.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: config.adminPhoneNumber,
          type: "template",
          template: {
            name: config.templateName,
            language: { code: config.templateLanguage },
            components: [
              {
                type: "body",
                parameters: parameters.map((text) => ({ type: "text", text })),
              },
            ],
          },
        }),
        signal: AbortSignal.timeout(10_000),
      },
    );
    const result = (await response.json()) as MetaResponse;
    const messageId = result.messages?.[0]?.id;

    if (!response.ok || !messageId) {
      const code = result.error?.code
        ? String(result.error.code)
        : `HTTP_${response.status}`;
      const summary = result.error?.type
        ? `${result.error.type} (${code})`
        : `Meta Cloud API did not accept the message (${code}).`;
      await updateNotification(client, notification.id, {
        status: "send_failed",
        provider_error_code: code,
        provider_error_summary: summary,
      });
      console.error(
        `WhatsApp notification send failed for ${booking.bookingReference}: ${summary}`,
      );
      return;
    }

    await updateNotification(client, notification.id, {
      status: "accepted",
      provider_message_id: messageId,
      accepted_at: new Date().toISOString(),
      provider_error_code: null,
      provider_error_summary: null,
    });
  } catch (error) {
    const summary =
      error instanceof Error ? error.message.slice(0, 500) : "Unknown send error.";
    await updateNotification(client, notification.id, {
      status: "send_failed",
      provider_error_code: "REQUEST_FAILED",
      provider_error_summary: summary,
    });
    console.error(
      `WhatsApp notification send failed for ${booking.bookingReference}: ${summary}`,
    );
  }
}
