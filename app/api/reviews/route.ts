import { NextRequest, NextResponse } from "next/server";
import { packages } from "../../packages-data";
import {
  createPublicReviewsClient,
  createServiceReviewsClient,
} from "../../../lib/reviews-server";

const publicReviewFields =
  "id,package_slug,customer_name,rating,review_text,customer_photo_url,verified_booking,created_at";

export async function GET(request: NextRequest) {
  const client = createPublicReviewsClient();
  if (!client) {
    return NextResponse.json(
      { error: "Customer reviews are not configured yet." },
      { status: 503 },
    );
  }

  const packageSlug = request.nextUrl.searchParams.get("package");
  if (packageSlug && !packages.some((item) => item.slug === packageSlug)) {
    return NextResponse.json({ error: "Unknown package." }, { status: 400 });
  }

  let query = client
    .from("customer_reviews")
    .select(publicReviewFields)
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(100);

  if (packageSlug) query = query.eq("package_slug", packageSlug);

  const { data, error } = await query;
  if (error) {
    console.error("Could not load approved customer reviews:", error.message);
    return NextResponse.json(
      { error: "Customer reviews could not be loaded. Please try again later." },
      { status: 500 },
    );
  }

  return NextResponse.json(
    { reviews: data ?? [] },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: NextRequest) {
  const client = createServiceReviewsClient();

  if (!client) {
    return NextResponse.json(
      { error: "Review submission is not configured yet." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid review submission." }, { status: 400 });
  }

  const submission = body as Record<string, unknown>;
  const packageSlug = submission.packageSlug;
  const customerName =
    typeof submission.customerName === "string"
      ? submission.customerName.trim()
      : "";
  const reviewText =
    typeof submission.reviewText === "string"
      ? submission.reviewText.trim()
      : "";
  const rating = submission.rating;
  const customerPhotoUrl =
    typeof submission.customerPhotoUrl === "string"
      ? submission.customerPhotoUrl.trim()
      : "";
  const honeypot =
    typeof submission.website === "string" ? submission.website.trim() : "";

  if (honeypot) {
    return NextResponse.json(
      { error: "Review submission could not be accepted." },
      { status: 400 },
    );
  }

  if (
    typeof packageSlug !== "string" ||
    !packages.some((item) => item.slug === packageSlug)
  ) {
    return NextResponse.json(
      { error: "Choose a valid GoaXplore package." },
      { status: 400 },
    );
  }

  if (customerName.length < 2 || customerName.length > 80) {
    return NextResponse.json(
      { error: "Name must be between 2 and 80 characters." },
      { status: 400 },
    );
  }

  if (
    typeof rating !== "number" ||
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    return NextResponse.json(
      { error: "Choose a rating from 1 to 5 stars." },
      { status: 400 },
    );
  }

  if (reviewText.length < 10 || reviewText.length > 2000) {
    return NextResponse.json(
      { error: "Review must be between 10 and 2,000 characters." },
      { status: 400 },
    );
  }

  if (customerPhotoUrl) {
    try {
      const photoUrl = new URL(customerPhotoUrl);
      if (photoUrl.protocol !== "https:" || customerPhotoUrl.length > 2048) {
        throw new Error("Invalid URL");
      }
    } catch {
      return NextResponse.json(
        { error: "Customer photo must be a valid HTTPS image URL." },
        { status: 400 },
      );
    }
  }

  const { error } = await client.from("customer_reviews").insert({
    package_slug: packageSlug,
    customer_name: customerName,
    rating: Number(rating),
    review_text: reviewText,
    customer_photo_url: customerPhotoUrl || null,
    status: "pending",
    verified_booking: false,
  });

  if (error) {
    console.error("Could not save customer review:", error.message);
    return NextResponse.json(
      { error: "Your review could not be saved. Please try again later." },
      { status: 500 },
    );
  }

  return NextResponse.json(
    {
      message:
        "Thank you. Your review was submitted for moderation and will appear only if approved.",
    },
    { status: 201 },
  );
}
