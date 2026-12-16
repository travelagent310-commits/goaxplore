"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { PublicReview } from "./review-types";
import { packages } from "./packages-data";

export default function CustomerReviews({
  packageSlug,
}: {
  packageSlug?: string;
}) {
  const [reviewResult, setReviewResult] = useState<{
    key: string;
    reviews: PublicReview[];
    error: string;
  }>({ key: "", reviews: [], error: "" });
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [rating, setRating] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [customerPhotoUrl, setCustomerPhotoUrl] = useState("");
  const [website, setWebsite] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitMessage, setSubmitMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const requestKey = `${packageSlug ?? "all"}:${reloadKey}`;
  const hasCurrentResult = reviewResult.key === requestKey;
  const reviews = hasCurrentResult ? reviewResult.reviews : [];
  const loading = !hasCurrentResult;
  const loadError = hasCurrentResult ? reviewResult.error : "";

  useEffect(() => {
    let active = true;
    const query = packageSlug
      ? `?package=${encodeURIComponent(packageSlug)}`
      : "";

    fetch(`/api/reviews${query}`, { cache: "no-store" })
      .then(async (response) => {
        const result = (await response.json()) as {
          reviews?: PublicReview[];
          error?: string;
        };
        if (!response.ok) {
          throw new Error(
            result.error ??
              "Customer reviews could not be loaded. Please try again later.",
          );
        }
        return result.reviews ?? [];
      })
      .then((result) => {
        if (active) {
          setReviewResult({ key: requestKey, reviews: result, error: "" });
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setReviewResult({
            key: requestKey,
            reviews: [],
            error:
              error instanceof Error
                ? error.message
                : "Customer reviews could not be loaded.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [packageSlug, reloadKey, requestKey]);

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError("");
    setSubmitMessage("");

    if (!packageSlug && !rating) {
      setSubmitError("Choose a package and a star rating before submitting.");
      return;
    }

    const reviewPackageSlug =
      packageSlug ??
      (event.currentTarget.elements.namedItem(
        "review-package",
      ) as HTMLSelectElement | null)?.value;

    if (!reviewPackageSlug || !rating) {
      setSubmitError("Choose a package and a star rating before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageSlug: reviewPackageSlug,
          customerName,
          rating: Number(rating),
          reviewText,
          customerPhotoUrl,
          website,
        }),
      });
      const result = (await response.json()) as { message?: string; error?: string };

      if (!response.ok) {
        setSubmitError(result.error ?? "Your review could not be submitted.");
        return;
      }

      setSubmitMessage(
        result.message ??
          "Your review has been submitted for moderation.",
      );
      setCustomerName("");
      setRating("");
      setReviewText("");
      setCustomerPhotoUrl("");
      setWebsite("");
      setIsFormOpen(false);
      setReloadKey((key) => key + 1);
    } catch {
      setSubmitError(
        "Could not reach the review service. Please try again later.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="customer-reviews"
      aria-labelledby={packageSlug ? "package-reviews-heading" : "reviews-heading"}
      className={
        packageSlug
          ? "relative overflow-hidden rounded-3xl border border-cyan-100 bg-gradient-to-b from-white to-cyan-50/60 p-5 sm:p-7"
          : "relative overflow-hidden bg-gradient-to-b from-white via-cyan-50/50 to-white px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
      }
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-extrabold tracking-[0.18em] text-cyan-700">
              GUEST STORIES
            </p>
            <h2
              id={packageSlug ? "package-reviews-heading" : "reviews-heading"}
              className="mt-2 text-3xl font-black tracking-tight text-blue-950 sm:text-4xl"
            >
              What Our Customers Say
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
              Reviews appear here only after GoaXplore approves them.
              Verification labels are added only after a booking is checked.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setIsFormOpen((open) => !open);
              setSubmitError("");
            }}
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-gradient-to-r from-cyan-600 to-blue-800 px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-blue-900/15 transition hover:-translate-y-0.5 hover:from-cyan-700 hover:to-blue-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700"
          >
            {isFormOpen ? "Close Review Form" : "Write a Review"}
          </button>
        </div>

        {loadError && (
          <p
            role="status"
            className="mt-7 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm leading-6 text-amber-950"
          >
            {loadError} Configure the Supabase review backend to enable
            persistent customer reviews.
          </p>
        )}

        {loading && !loadError && (
          <p className="mt-8 text-sm text-slate-500" role="status">
            Loading approved reviews…
          </p>
        )}

        {!loading && !loadError && reviews.length === 0 && (
          <div className="mt-8 rounded-2xl border border-dashed border-cyan-200 bg-white/80 px-5 py-8 text-center">
            <p className="font-bold text-blue-950">No approved reviews yet.</p>
            <p className="mt-2 text-sm text-slate-600">
              Be the first to share your GoaXplore experience.
            </p>
          </div>
        )}

        {reviews.length > 0 && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_12px_36px_-24px_rgba(15,55,90,0.35)] transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-6"
              >
                <div
                  className="flex items-center gap-3"
                  aria-label={`${review.rating} out of 5 stars`}
                >
                  <span
                    className="tracking-[0.12em] text-amber-500"
                    aria-hidden="true"
                  >
                    {"★".repeat(review.rating)}
                    <span className="text-slate-200">
                      {"★".repeat(5 - review.rating)}
                    </span>
                  </span>
                  <span className="sr-only">{review.rating} out of 5 stars</span>
                </div>
                <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                  “{review.review_text}”
                </p>
                <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <div className="flex min-w-0 items-center gap-3">
                    {review.customer_photo_url ? (
                      // Customer-provided HTTPS image URLs are validated by the review API.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={review.customer_photo_url}
                        alt={`${review.customer_name} profile`}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="h-10 w-10 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-cyan-100 text-sm font-black text-cyan-900"
                      >
                        {review.customer_name.charAt(0).toUpperCase()}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-extrabold text-blue-950">
                        {review.customer_name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {new Intl.DateTimeFormat("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        }).format(new Date(review.created_at))}
                      </p>
                    </div>
                  </div>
                  {review.verified_booking && (
                    <span className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-extrabold tracking-wide text-emerald-800">
                      ✓ VERIFIED BOOKING
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {submitMessage && (
          <p
            role="status"
            className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-900"
          >
            {submitMessage}
          </p>
        )}

        {isFormOpen && (
          <form
            onSubmit={submitReview}
            className="mt-8 rounded-3xl border border-cyan-100 bg-white p-5 shadow-[0_20px_60px_-36px_rgba(15,55,90,0.45)] sm:p-8"
          >
            <div className="mb-6">
              <p className="text-xs font-extrabold tracking-[0.16em] text-cyan-700">
                SHARE YOUR EXPERIENCE
              </p>
              <h3 className="mt-2 text-2xl font-black text-blue-950">
                Write a Review
              </h3>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              {!packageSlug && (
                <div className="sm:col-span-2">
                  <label
                    htmlFor="review-package"
                    className="text-sm font-bold text-slate-800"
                  >
                    Package
                  </label>
                  <select
                    id="review-package"
                    name="review-package"
                    defaultValue=""
                    required
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100"
                  >
                    <option value="" disabled>
                      Select the package you experienced
                    </option>
                    {packages.map((item) => (
                      <option key={item.slug} value={item.slug}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              {packageSlug && (
                <p className="sm:col-span-2 text-sm text-slate-600">
                  Package:{" "}
                  <span className="font-bold text-blue-950">
                    {packages.find((item) => item.slug === packageSlug)?.name ??
                      packageSlug}
                  </span>
                </p>
              )}
              <div>
                <label
                  htmlFor="review-name"
                  className="text-sm font-bold text-slate-800"
                >
                  Your name
                </label>
                <input
                  id="review-name"
                  value={customerName}
                  onChange={(event) => setCustomerName(event.target.value)}
                  minLength={2}
                  maxLength={80}
                  required
                  autoComplete="name"
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100"
                  placeholder="Enter your name"
                />
              </div>
              <div>
                <label
                  htmlFor="review-rating"
                  className="text-sm font-bold text-slate-800"
                >
                  Star rating
                </label>
                <select
                  id="review-rating"
                  value={rating}
                  onChange={(event) => setRating(event.target.value)}
                  required
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100"
                >
                  <option value="" disabled>
                    Select a rating
                  </option>
                  {[5, 4, 3, 2, 1].map((stars) => (
                    <option key={stars} value={stars}>
                      {stars} {stars === 1 ? "star" : "stars"}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="review-text"
                  className="text-sm font-bold text-slate-800"
                >
                  Your experience
                </label>
                <textarea
                  id="review-text"
                  value={reviewText}
                  onChange={(event) => setReviewText(event.target.value)}
                  minLength={10}
                  maxLength={2000}
                  required
                  rows={5}
                  className="mt-2 w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm leading-6 outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100"
                  placeholder="Tell us about your experience (10–2,000 characters)"
                />
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="review-photo"
                  className="text-sm font-bold text-slate-800"
                >
                  Customer photo URL{" "}
                  <span className="font-normal text-slate-500">(optional)</span>
                </label>
                <input
                  id="review-photo"
                  type="url"
                  inputMode="url"
                  value={customerPhotoUrl}
                  onChange={(event) => setCustomerPhotoUrl(event.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100"
                  placeholder="https://…"
                />
                <p className="mt-1.5 text-xs text-slate-500">
                  Use a photo you own or have permission to share. Only HTTPS
                  image URLs are accepted.
                </p>
              </div>
            </div>

            <div
              aria-hidden="true"
              className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden"
            >
              <label htmlFor="review-website">Leave this field empty</label>
              <input
                id="review-website"
                value={website}
                onChange={(event) => setWebsite(event.target.value)}
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            {submitError && (
              <p role="alert" className="mt-5 text-sm font-semibold text-rose-700">
                {submitError}
              </p>
            )}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-12 items-center justify-center rounded-xl bg-gradient-to-r from-cyan-600 to-blue-800 px-6 py-3 text-sm font-extrabold text-white shadow-md transition hover:from-cyan-700 hover:to-blue-950 disabled:cursor-wait disabled:opacity-60"
              >
                {submitting ? "Submitting…" : "Submit for Review"}
              </button>
              <p className="text-xs leading-5 text-slate-500">
                Reviews are not public until approved. Verification is separate
                and only added after a booking check.
              </p>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
