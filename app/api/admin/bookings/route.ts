import { NextRequest, NextResponse } from "next/server";
import { authorizeAdmin } from "../../../../lib/reviews-server";
import { bookingStatuses } from "../../../../lib/booking-types";
import { packages } from "../../../packages-data";

const pageSize = 50;
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

function isValidDate(value: string) {
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return (
    datePattern.test(value) &&
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

function escapeLikePattern(value: string) {
  return value.replace(/[\\%_]/g, "\\$&");
}

async function readJsonBody(request: NextRequest) {
  try {
    const raw = await request.text();
    if (raw.length > 8_192) return null;
    const body: unknown = JSON.parse(raw);
    if (!body || typeof body !== "object" || Array.isArray(body)) return null;
    return body as Record<string, unknown>;
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const authorization = await authorizeAdmin(request);
  if (!authorization.authorized) return authorization.response;

  const params = request.nextUrl.searchParams;
  const pageValue = params.get("page") ?? "1";
  const page = /^\d+$/.test(pageValue) ? Number(pageValue) : NaN;
  const customerName = (params.get("name") ?? "").trim();
  const mobile = (params.get("mobile") ?? "").trim();
  const travelDate = params.get("travelDate") ?? "";
  const packageId = params.get("packageId") ?? "";
  const status = params.get("status") ?? "all";

  if (!Number.isSafeInteger(page) || page < 1 || page > 100_000) {
    return NextResponse.json({ error: "Invalid page number." }, { status: 400 });
  }
  if (customerName.length > 100) {
    return NextResponse.json({ error: "Name search is too long." }, { status: 400 });
  }
  if (
    mobile.length > 32 ||
    !/^[\d+\s().-]*$/.test(mobile)
  ) {
    return NextResponse.json({ error: "Enter a valid mobile search." }, { status: 400 });
  }
  if (travelDate && !isValidDate(travelDate)) {
    return NextResponse.json({ error: "Enter a valid travel date." }, { status: 400 });
  }
  if (packageId && !packages.some((item) => item.id === packageId)) {
    return NextResponse.json({ error: "Unknown package filter." }, { status: 400 });
  }
  if (status !== "all" && !bookingStatuses.includes(status as (typeof bookingStatuses)[number])) {
    return NextResponse.json({ error: "Unknown booking status." }, { status: 400 });
  }

  let query = authorization.client
    .from("customer_bookings")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false });

  if (customerName) {
    query = query.ilike("customer_name", `%${escapeLikePattern(customerName)}%`);
  }
  const mobileDigits = mobile.replace(/\D/g, "");
  if (mobileDigits) {
    query = query.ilike("mobile_number", `%${mobileDigits}%`);
  }
  if (travelDate) query = query.eq("travel_date", travelDate);
  if (packageId) query = query.eq("package_id", packageId);
  if (status !== "all") query = query.eq("status", status);

  const offset = (page - 1) * pageSize;
  const { data, error, count } = await query.range(offset, offset + pageSize - 1);
  if (error) {
    console.error("Could not load booking records:", error.message);
    return NextResponse.json(
      { error: "Bookings could not be loaded. Please try again." },
      { status: 500 },
    );
  }

  return NextResponse.json(
    {
      bookings: data ?? [],
      total: count ?? 0,
      page,
      pageSize,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function PATCH(request: NextRequest) {
  const authorization = await authorizeAdmin(request);
  if (!authorization.authorized) return authorization.response;

  const body = await readJsonBody(request);
  if (!body) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const id = body.id;
  if (typeof id !== "string" || !uuidPattern.test(id)) {
    return NextResponse.json({ error: "Invalid booking ID." }, { status: 400 });
  }

  const hasStatus = Object.prototype.hasOwnProperty.call(body, "status");
  const hasAdvance = Object.prototype.hasOwnProperty.call(
    body,
    "advanceReceivedPaise",
  );
  const hasBalance = Object.prototype.hasOwnProperty.call(
    body,
    "balanceReceivedPaise",
  );
  if (!hasStatus && !hasAdvance && !hasBalance) {
    return NextResponse.json({ error: "No booking changes were provided." }, { status: 400 });
  }

  const changes: Record<string, string | number | null> = {
    updated_at: new Date().toISOString(),
  };

  if (hasStatus) {
    if (
      typeof body.status !== "string" ||
      !bookingStatuses.includes(body.status as (typeof bookingStatuses)[number])
    ) {
      return NextResponse.json({ error: "Unknown booking status." }, { status: 400 });
    }
    changes.status = body.status;
  }

  if (hasAdvance || hasBalance) {
    if (body.paymentVerified !== true) {
      return NextResponse.json(
        {
          error:
            "Confirm that you verified the payment before recording an amount.",
        },
        { status: 400 },
      );
    }

    const { data: currentBooking, error: lookupError } = await authorization.client
      .from("customer_bookings")
      .select(
        "status,advance_amount_paise,balance_amount_paise,advance_received_paise,balance_received_paise",
      )
      .eq("id", id)
      .maybeSingle();

    if (lookupError) {
      console.error("Could not load booking before payment update:", lookupError.message);
      return NextResponse.json(
        { error: "The booking could not be checked before payment update." },
        { status: 500 },
      );
    }
    if (!currentBooking) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }
    if (currentBooking.status === "cancelled") {
      return NextResponse.json(
        { error: "Reactivate the booking before recording payment." },
        { status: 409 },
      );
    }

    const verifiedAt = new Date().toISOString();
    const adminEmail = authorization.user.email ?? authorization.user.id;

    if (hasAdvance) {
      const amount = body.advanceReceivedPaise;
      if (
        typeof amount !== "number" ||
        !Number.isSafeInteger(amount) ||
        amount < 0 ||
        amount > currentBooking.advance_amount_paise
      ) {
        return NextResponse.json(
          { error: "Advance received must be between zero and the advance due." },
          { status: 400 },
        );
      }
      changes.advance_received_paise = amount;
      changes.advance_payment_verified_at = amount ? verifiedAt : null;
      changes.advance_payment_verified_by = amount ? adminEmail : null;
    }

    if (hasBalance) {
      const amount = body.balanceReceivedPaise;
      if (
        typeof amount !== "number" ||
        !Number.isSafeInteger(amount) ||
        amount < 0 ||
        amount > currentBooking.balance_amount_paise
      ) {
        return NextResponse.json(
          { error: "Balance received must be between zero and the remaining balance." },
          { status: 400 },
        );
      }
      changes.balance_received_paise = amount;
      changes.balance_payment_verified_at = amount ? verifiedAt : null;
      changes.balance_payment_verified_by = amount ? adminEmail : null;
    }
  }

  const { data, error } = await authorization.client
    .from("customer_bookings")
    .update(changes)
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) {
    console.error("Could not update booking:", error.message);
    return NextResponse.json(
      { error: "The booking could not be updated." },
      { status: 500 },
    );
  }
  if (!data) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }

  return NextResponse.json(
    { booking: data },
    { headers: { "Cache-Control": "no-store" } },
  );
}
