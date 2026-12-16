import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createServiceSupabaseClient } from "../../../lib/reviews-server";
import { validateBookingSubmission } from "../../../lib/booking-validation";
import { sendBookingWhatsAppNotification } from "../../../lib/whatsapp-notifications";

type StoredBooking = {
  id: string;
  bookingReference: string;
  createdAt: string;
  packageName: string;
  travelDate: string;
  adults: number;
  children: number;
  totalAmountPaise: number;
  advanceAmountPaise: number;
  balanceAmountPaise: number;
  status: string;
  paymentStatus: string;
  idempotentReplay: boolean;
};

const databaseSetupErrorCodes = new Set([
  "PGRST202",
  "PGRST204",
  "PGRST205",
  "23503",
  "23514",
  "42501",
  "42703",
  "42883",
  "42P01",
]);

function isStoredBooking(value: unknown): value is StoredBooking {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const booking = value as Record<string, unknown>;
  return (
    typeof booking.id === "string" &&
    typeof booking.bookingReference === "string" &&
    typeof booking.createdAt === "string" &&
    typeof booking.packageName === "string" &&
    typeof booking.travelDate === "string" &&
    Number.isSafeInteger(booking.adults) &&
    Number.isSafeInteger(booking.children) &&
    Number.isSafeInteger(booking.totalAmountPaise) &&
    Number.isSafeInteger(booking.advanceAmountPaise) &&
    Number.isSafeInteger(booking.balanceAmountPaise) &&
    typeof booking.status === "string" &&
    typeof booking.paymentStatus === "string" &&
    typeof booking.idempotentReplay === "boolean"
  );
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

function nativeFormResponse(
  title: string,
  message: string,
  status: number,
  bookingReference?: string,
  whatsappUrl?: string,
) {
  const bookingMarkup = bookingReference
    ? `<p class="reference">${escapeHtml(bookingReference)}</p>`
    : "";
  const whatsappMarkup = whatsappUrl
    ? `<a class="whatsapp" href="${escapeHtml(whatsappUrl)}" target="_blank" rel="noopener noreferrer">Open WhatsApp with booking details</a><p class="note">This opens a prepared message. You must send it yourself. Your request is saved as pending, not confirmed.</p>`
    : "";
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)} | GoaXplore</title><style>body{margin:0;background:#ecfeff;color:#0f172a;font:16px/1.6 Arial,sans-serif}.card{box-sizing:border-box;max-width:620px;margin:10vh auto;padding:32px;background:#fff;border-radius:24px;box-shadow:0 20px 60px #082f4930}h1{color:#082f49}.reference{padding:14px;background:#eff6ff;border-radius:12px;font-weight:800;word-break:break-all}.whatsapp{display:inline-block;margin-top:12px;padding:14px 18px;border-radius:12px;background:#128c7e;color:#fff;text-decoration:none;font-weight:700}.note{font-size:13px;color:#475569}a.back{display:inline-block;margin-top:18px;color:#0369a1}@media(max-width:680px){.card{margin:20px;padding:24px}}</style></head><body><main class="card"><p>GOAXPLORE</p><h1>${escapeHtml(title)}</h1><p>${escapeHtml(message)}</p>${bookingMarkup}${whatsappMarkup}<a class="back" href="/book">Return to booking form</a></main></body></html>`;

  return new Response(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    },
  });
}

function errorResponse(
  isNativeForm: boolean,
  message: string,
  status: number,
) {
  if (isNativeForm) {
    return nativeFormResponse("Booking request not saved", message, status);
  }
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: NextRequest) {
  const contentType = request.headers.get("content-type") ?? "";
  const isNativeForm =
    contentType.includes("application/x-www-form-urlencoded") ||
    contentType.includes("multipart/form-data");

  let input: unknown;
  try {
    if (contentType.includes("application/json")) {
      const body = await request.text();
      if (body.length > 16_384) {
        return errorResponse(isNativeForm, "Booking details are too large.", 413);
      }
      input = JSON.parse(body);
    } else if (isNativeForm) {
      const contentLength = Number(request.headers.get("content-length"));
      if (Number.isFinite(contentLength) && contentLength > 16_384) {
        return errorResponse(isNativeForm, "Booking details are too large.", 413);
      }
      const formData = await request.formData();
      input = Object.fromEntries(formData.entries());
    } else {
      return errorResponse(
        false,
        "Send booking details as JSON or a web form.",
        415,
      );
    }
  } catch {
    return errorResponse(false, "Booking details could not be read.", 400);
  }

  const result = validateBookingSubmission(input);
  if (!result.valid) {
    return errorResponse(isNativeForm, result.error, 400);
  }

  const formIdempotencyKey =
    input && typeof input === "object" && !Array.isArray(input)
      ? (input as Record<string, unknown>).idempotencyKey
      : undefined;
  const idempotencyKey =
    request.headers.get("idempotency-key")?.trim() ??
    (typeof formIdempotencyKey === "string" ? formIdempotencyKey.trim() : "");
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      idempotencyKey,
    )
  ) {
    return errorResponse(
      isNativeForm,
      "The booking form needs a fresh submission token. Reload the form and try again.",
      400,
    );
  }

  const client = createServiceSupabaseClient();
  if (!client) {
    return errorResponse(
      isNativeForm,
      "Online booking requests are not configured yet. Please contact GoaXplore directly.",
      503,
    );
  }

  const { submission, package: selectedPackage } = result;
  const requestFingerprint = createHash("sha256")
    .update(
      JSON.stringify([
        submission.customerName,
        submission.whatsappNumber,
        submission.email,
        submission.packageId,
        submission.packageTierId,
        submission.travelDate,
        submission.adults,
        submission.children,
        submission.hotelLocation,
        submission.specialRequests,
      ]),
    )
    .digest("hex");

  let savedBooking: StoredBooking;
  try {
    const { data, error } = await client.rpc("create_customer_booking", {
      p_idempotency_key: idempotencyKey,
      p_request_fingerprint: requestFingerprint,
      p_customer_name: submission.customerName,
      p_mobile_number: submission.whatsappNumber,
      p_email: submission.email,
      p_package_id: submission.packageId,
      p_expected_unit_price_paise: result.amounts.unitPricePaise,
      p_package_tier_id: submission.packageTierId,
      p_travel_date: submission.travelDate,
      p_adults: submission.adults,
      p_children: submission.children,
      p_hotel_location: submission.hotelLocation,
      p_special_requests: submission.specialRequests,
    });

    if (error) {
      if (error.message.includes("IDEMPOTENCY_KEY_REUSED")) {
        return errorResponse(
          isNativeForm,
          "This submission token was used for different booking details. Reload the form and submit again.",
          409,
        );
      }
      if (error.message.includes("PACKAGE_PRICE_MISMATCH")) {
        console.error(
          "Booking price catalog differs from the current package configuration.",
        );
        return errorResponse(
          isNativeForm,
          "Package pricing is being updated. Please contact GoaXplore before submitting this request.",
          503,
        );
      }
      if (
        error.message.includes("PACKAGE_NOT_AVAILABLE") ||
        error.message.includes("PACKAGE_TIER_NOT_AVAILABLE")
      ) {
        return errorResponse(
          isNativeForm,
          "That package option is not currently available for booking.",
          409,
        );
      }
      if (
        error.message.includes("INVALID_BOOKING_DETAILS") ||
        error.message.includes("INVALID_IDEMPOTENCY_KEY")
      ) {
        return errorResponse(
          isNativeForm,
          "Booking details could not be accepted. Review your information and try again.",
          400,
        );
      }
      console.error("Could not save booking request:", {
        code: error.code,
        message: error.message,
      });
      if (databaseSetupErrorCodes.has(error.code)) {
        return errorResponse(
          isNativeForm,
          "The booking database is not ready to accept requests. Please contact GoaXplore.",
          503,
        );
      }
      return errorResponse(
        isNativeForm,
        "The booking request could not be saved. Please try again later.",
        500,
      );
    }
    if (!isStoredBooking(data)) {
      console.error("Booking RPC returned an invalid saved booking record.");
      return errorResponse(
        isNativeForm,
        "The booking service could not verify the saved request. Please try again later.",
        503,
      );
    }
    savedBooking = data;
  } catch (error) {
    console.error(
      "Booking database request failed:",
      error instanceof Error ? error.message : "Unknown database error.",
    );
    return errorResponse(
      isNativeForm,
      "The booking service could not save your request. Please try again later.",
      503,
    );
  }

  const bookingReference = savedBooking.bookingReference;
  const amounts = {
    totalAmountPaise: savedBooking.totalAmountPaise,
    advanceAmountPaise: savedBooking.advanceAmountPaise,
    balanceAmountPaise: savedBooking.balanceAmountPaise,
  };

  const { data: existingPaymentDetails, error: paymentDetailsError } = await client
    .from("customer_bookings")
    .select("upi_transaction_reference")
    .eq("id", savedBooking.id)
    .maybeSingle();

  if (paymentDetailsError) {
    console.error(
      `Could not read UPI reference for booking ${bookingReference}:`,
      paymentDetailsError.message,
    );
  } else if (savedBooking.idempotentReplay) {
    const existingReference =
      typeof existingPaymentDetails?.upi_transaction_reference === "string"
        ? existingPaymentDetails.upi_transaction_reference
        : "";
    if (existingReference !== submission.upiTransactionReference) {
      return errorResponse(
        isNativeForm,
        "This submission token was used with a different UPI transaction reference.",
        409,
      );
    }
    savedBooking.paymentStatus = "payment_pending";
  } else {
    const { error: referenceUpdateError } = await client
      .from("customer_bookings")
      .update({
        upi_transaction_reference: submission.upiTransactionReference,
        updated_at: new Date().toISOString(),
      })
      .eq("id", savedBooking.id);

    if (referenceUpdateError) {
      console.error(
        `Could not save UPI reference for booking ${bookingReference}:`,
        referenceUpdateError.message,
      );
      return errorResponse(
        isNativeForm,
        "The booking was saved, but the UPI reference could not be recorded. Please contact GoaXplore.",
        500,
      );
    }

    savedBooking.paymentStatus = "payment_pending";

    const { error: paymentInsertError } = await client
      .from("booking_payments")
      .upsert(
        {
          booking_id: savedBooking.id,
          payment_type: "advance",
          status: "pending",
          amount_paise: amounts.advanceAmountPaise,
          received_paise: 0,
          currency: "INR",
          provider: "upi_manual",
          provider_order_id: bookingReference,
          provider_payment_id: submission.upiTransactionReference,
        },
        {
          onConflict: "provider,provider_payment_id",
          ignoreDuplicates: true,
        },
      );

    if (paymentInsertError) {
      console.error(
        `Could not save pending advance payment for booking ${bookingReference}:`,
        paymentInsertError.message,
      );
    }
  }

  try {
    await sendBookingWhatsAppNotification(client, {
      id: savedBooking.id,
      bookingReference,
      customerName: submission.customerName,
      customerMobile: submission.whatsappNumber,
      packageName: savedBooking.packageName,
      travelDate: savedBooking.travelDate,
      adults: savedBooking.adults,
      children: savedBooking.children,
      hotelLocation: submission.hotelLocation,
      totalAmountPaise: amounts.totalAmountPaise,
      advanceAmountPaise: amounts.advanceAmountPaise,
      balanceAmountPaise: amounts.balanceAmountPaise,
      bookingStatus: savedBooking.status,
    });
  } catch (error) {
    console.error(
      `Booking ${bookingReference} was saved, but its WhatsApp notification could not be processed:`,
      error instanceof Error ? error.message : "Unknown notification error.",
    );
  }

  const whatsappMessage = [
    "Hi GoaXplore, I submitted a booking request.",
    `Booking reference: ${bookingReference}`,
    `Name: ${submission.customerName}`,
    `WhatsApp: ${submission.whatsappNumber}`,
    ...(submission.email ? [`Email: ${submission.email}`] : []),
    `Package: ${selectedPackage.name}`,
    `Travel date: ${submission.travelDate}`,
    `Adults: ${submission.adults}`,
    `Children: ${submission.children}`,
    `Hotel / location: ${submission.hotelLocation}`,
    `Estimated total: ₹${(amounts.totalAmountPaise / 100).toFixed(2)}`,
    `Estimated 20% advance: ₹${(amounts.advanceAmountPaise / 100).toFixed(2)}`,
    `Remaining 80% balance: ₹${(amounts.balanceAmountPaise / 100).toFixed(2)}`,
    `UPI transaction/reference ID: ${submission.upiTransactionReference}`,
    "Payment submitted for manual verification. Booking is not confirmed until GoaXplore verifies payment.",
    ...(submission.specialRequests
      ? [`Special requests: ${submission.specialRequests}`]
      : []),
    "Please verify availability and advise payment instructions. I understand this request is pending and not yet confirmed.",
  ].join("\n");
  const whatsappUrl = new URL("https://wa.me/919140405462");
  whatsappUrl.searchParams.set("text", whatsappMessage);

  if (isNativeForm) {
    return nativeFormResponse(
      "Booking request received",
      "Your booking request was saved successfully. GoaXplore must still check availability and confirm it.",
      savedBooking.idempotentReplay ? 200 : 201,
      bookingReference,
      whatsappUrl.toString(),
    );
  }

  return NextResponse.json(
    {
      bookingReference,
      status: savedBooking.status,
      paymentStatus: savedBooking.paymentStatus,
      createdAt: savedBooking.createdAt,
      packageName: savedBooking.packageName,
      travelDate: savedBooking.travelDate,
      adults: savedBooking.adults,
      children: savedBooking.children,
      totalAmountPaise: savedBooking.totalAmountPaise,
      advanceAmountPaise: savedBooking.advanceAmountPaise,
      balanceAmountPaise: savedBooking.balanceAmountPaise,
      whatsappUrl: whatsappUrl.toString(),
    },
    {
      status: savedBooking.idempotentReplay ? 200 : 201,
      headers: { "Cache-Control": "no-store" },
    },
  );
}
