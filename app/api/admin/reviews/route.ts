import { NextRequest, NextResponse } from "next/server";
import {
  authorizeReviewAdmin,
} from "../../../../lib/reviews-server";

const reviewFields =
  "id,package_slug,customer_name,rating,review_text,customer_photo_url,verified_booking,created_at,status";
const validStatuses = ["pending", "approved", "rejected", "all"] as const;
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function readJsonBody(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) return null;
    return body as Record<string, unknown>;
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const authorization = await authorizeReviewAdmin(request);
  if (!authorization.authorized) return authorization.response;

  const requestedStatus = request.nextUrl.searchParams.get("status") ?? "pending";
  if (!validStatuses.includes(requestedStatus as (typeof validStatuses)[number])) {
    return NextResponse.json({ error: "Unknown review status." }, { status: 400 });
  }

  let query = authorization.client
    .from("customer_reviews")
    .select(reviewFields)
    .order("created_at", { ascending: false })
    .limit(200);

  if (requestedStatus !== "all") {
    query = query.eq("status", requestedStatus);
  }

  const { data, error } = await query;
  if (error) {
    console.error("Could not load reviews for moderation:", error.message);
    return NextResponse.json(
      { error: "Reviews could not be loaded. Please try again." },
      { status: 500 },
    );
  }

  return NextResponse.json(
    { reviews: data ?? [] },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function PATCH(request: NextRequest) {
  const authorization = await authorizeReviewAdmin(request);
  if (!authorization.authorized) return authorization.response;

  const body = await readJsonBody(request);
  if (!body) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { id, action } = body;
  if (typeof id !== "string" || !uuidPattern.test(id)) {
    return NextResponse.json({ error: "Invalid review ID." }, { status: 400 });
  }

  if (
    action !== "approve" &&
    action !== "reject" &&
    action !== "verify" &&
    action !== "unverify"
  ) {
    return NextResponse.json({ error: "Invalid moderation action." }, { status: 400 });
  }

  if (action === "verify" && body.bookingChecked !== true) {
    return NextResponse.json(
      { error: "Confirm that you checked the booking before verifying it." },
      { status: 400 },
    );
  }

  if (action === "verify") {
    const { data: review, error: lookupError } = await authorization.client
      .from("customer_reviews")
      .select("status")
      .eq("id", id)
      .maybeSingle();

    if (lookupError) {
      console.error("Could not check review before verification:", lookupError.message);
      return NextResponse.json(
        { error: "The booking review could not be checked." },
        { status: 500 },
      );
    }

    if (!review) {
      return NextResponse.json({ error: "Review not found." }, { status: 404 });
    }

    if (review.status !== "approved") {
      return NextResponse.json(
        { error: "Approve a review before marking its booking verified." },
        { status: 409 },
      );
    }
  }

  const changes =
    action === "approve"
      ? { status: "approved" }
      : action === "reject"
        ? { status: "rejected" }
        : { verified_booking: action === "verify" };

  let updateQuery = authorization.client
    .from("customer_reviews")
    .update(changes)
    .eq("id", id);

  if (action === "verify") {
    updateQuery = updateQuery.eq("status", "approved");
  }

  const { data, error } = await updateQuery
    .select(reviewFields)
    .maybeSingle();

  if (error) {
    console.error("Could not moderate customer review:", error.message);
    return NextResponse.json(
      { error: "The review could not be updated." },
      { status: 500 },
    );
  }

  if (!data) {
    if (action === "verify") {
      return NextResponse.json(
        { error: "Only an approved review can be marked as booking-verified." },
        { status: 409 },
      );
    }
    return NextResponse.json({ error: "Review not found." }, { status: 404 });
  }

  return NextResponse.json({ review: data });
}

export async function DELETE(request: NextRequest) {
  const authorization = await authorizeReviewAdmin(request);
  if (!authorization.authorized) return authorization.response;

  const body = await readJsonBody(request);
  const id = body?.id;
  if (typeof id !== "string" || !uuidPattern.test(id)) {
    return NextResponse.json({ error: "Invalid review ID." }, { status: 400 });
  }

  const { data, error } = await authorization.client
    .from("customer_reviews")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Could not delete customer review:", error.message);
    return NextResponse.json(
      { error: "The review could not be deleted." },
      { status: 500 },
    );
  }

  if (!data) {
    return NextResponse.json({ error: "Review not found." }, { status: 404 });
  }

  return NextResponse.json({ deleted: true });
}
