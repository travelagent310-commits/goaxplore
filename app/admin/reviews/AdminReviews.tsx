"use client";

import type { Session } from "@supabase/supabase-js";
import { useEffect, useState, type FormEvent } from "react";
import type { ReviewModerationItem } from "../../review-types";
import { createClient as createSupabaseBrowserClient } from "../../../utils/supabase/client";

const supabase = createSupabaseBrowserClient();

const statuses = ["pending", "approved", "rejected", "all"] as const;
type ReviewStatus = (typeof statuses)[number];

export default function AdminReviews() {
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<ReviewStatus>("pending");
  const [refreshKey, setRefreshKey] = useState(0);
  const [reviewResult, setReviewResult] = useState<{
    key: string;
    reviews: ReviewModerationItem[];
    error: string;
  }>({ key: "", reviews: [], error: "" });
  const [busyReviewId, setBusyReviewId] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const requestKey = session
    ? `${session.access_token}:${status}:${refreshKey}`
    : "";
  const hasCurrentResult = reviewResult.key === requestKey;
  const reviews = hasCurrentResult ? reviewResult.reviews : [];
  const loading = Boolean(session) && !hasCurrentResult;
  const reviewLoadError = hasCurrentResult ? reviewResult.error : "";

  useEffect(() => {
    if (!supabase) return;
    let active = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) setErrorMessage(error.message);
      setSession(data.session);
      setAuthReady(true);
    }).catch((error: unknown) => {
      if (!active) return;
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not check the existing admin session.",
      );
      setAuthReady(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAuthReady(true);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!session) return;
    let active = true;

    fetch(`/api/admin/reviews?status=${status}`, {
      headers: { Authorization: `Bearer ${session.access_token}` },
      cache: "no-store",
    })
      .then(async (response) => {
        const result = (await response.json()) as {
          reviews?: ReviewModerationItem[];
          error?: string;
        };
        if (!response.ok) {
          throw new Error(result.error ?? "Could not load reviews.");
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
              error instanceof Error ? error.message : "Could not load reviews.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [requestKey, session, status]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    if (!supabase) return;
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) setErrorMessage(error.message);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not sign in.",
      );
    }
  }

  async function signOut() {
    if (!supabase) return;
    setErrorMessage("");
    const { error } = await supabase.auth.signOut();
    if (error) setErrorMessage(error.message);
  }

  async function moderate(
    review: ReviewModerationItem,
    action: "approve" | "reject" | "verify" | "unverify" | "delete",
  ) {
    if (!session) return;

    if (
      action === "verify" &&
      !window.confirm(
        "Confirm that you checked this customer's booking record before marking it verified.",
      )
    ) {
      return;
    }

    if (
      action === "delete" &&
      !window.confirm("Permanently delete this review?")
    ) {
      return;
    }

    setBusyReviewId(review.id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const isDelete = action === "delete";
      const response = await fetch("/api/admin/reviews", {
        method: isDelete ? "DELETE" : "PATCH",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: review.id,
          ...(isDelete ? {} : { action }),
          ...(action === "verify" ? { bookingChecked: true } : {}),
        }),
      });
      const result = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(result.error ?? "The review action failed.");
      }

      setSuccessMessage(
        isDelete ? "Review deleted." : "Review updated successfully.",
      );
      setRefreshKey((key) => key + 1);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "The review action failed.",
      );
    } finally {
      setBusyReviewId("");
    }
  }

  if (!supabase) {
    return (
      <section className="rounded-3xl border border-amber-200 bg-amber-50 p-6 text-amber-950">
        <h2 className="text-xl font-black">Supabase is not configured</h2>
        <p className="mt-2 text-sm leading-6">
          Set NEXT_PUBLIC_SUPABASE_URL and
          NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY for
          the admin sign-in screen. Server-side moderation also requires
          SUPABASE_SERVICE_ROLE_KEY and REVIEWS_ADMIN_EMAILS.
        </p>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      {!session && (
        <form
          onSubmit={signIn}
          className="mx-auto max-w-lg rounded-3xl border border-white bg-white p-6 shadow-[0_20px_60px_-32px_rgba(15,55,90,0.35)] sm:p-8"
        >
          <p className="text-xs font-extrabold tracking-[0.16em] text-cyan-700">
            AUTHORIZED STAFF ONLY
          </p>
          <h2 className="mt-2 text-2xl font-black text-blue-950">
            Admin sign in
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Use a confirmed Supabase Auth account listed in the server-side
            REVIEWS_ADMIN_EMAILS setting.
          </p>
          <label
            htmlFor="admin-email"
            className="mt-6 block text-sm font-bold text-slate-800"
          >
            Email
          </label>
          <input
            id="admin-email"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100"
          />
          <label
            htmlFor="admin-password"
            className="mt-4 block text-sm font-bold text-slate-800"
          >
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100"
          />
          {errorMessage && (
            <p role="alert" className="mt-4 text-sm font-semibold text-rose-700">
              {errorMessage}
            </p>
          )}
          <button
            type="submit"
            className="mt-6 min-h-12 w-full rounded-xl bg-gradient-to-r from-cyan-600 to-blue-800 px-5 py-3 text-sm font-extrabold text-white shadow-lg transition hover:from-cyan-700 hover:to-blue-950"
          >
            Sign in
          </button>
          {!authReady && (
            <p className="mt-3 text-center text-xs text-slate-500">
              Checking existing admin session…
            </p>
          )}
        </form>
      )}

      {session && (
        <>
          <div className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
            <div>
              <p className="text-xs font-extrabold tracking-[0.16em] text-cyan-700">
                SIGNED IN
              </p>
              <p className="mt-1 font-bold text-blue-950">{session.user.email}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <label className="sr-only" htmlFor="review-status-filter">
                Filter reviews by status
              </label>
              <select
                id="review-status-filter"
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value as ReviewStatus)
                }
                className="min-h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800"
              >
                {statuses.map((reviewStatus) => (
                  <option key={reviewStatus} value={reviewStatus}>
                    {reviewStatus[0].toUpperCase() + reviewStatus.slice(1)}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setRefreshKey((key) => key + 1)}
                disabled={loading}
                className="min-h-11 rounded-xl border border-cyan-200 bg-cyan-50 px-4 text-sm font-bold text-blue-900 transition hover:bg-cyan-100 disabled:opacity-60"
              >
                {loading ? "Loading…" : "Refresh"}
              </button>
              <button
                type="button"
                onClick={() => void signOut()}
                className="min-h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
              >
                Sign out
              </button>
            </div>
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-6 text-rose-900"
            >
              {errorMessage}
            </p>
          )}
          {reviewLoadError && (
            <p
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-6 text-rose-900"
            >
              {reviewLoadError}
            </p>
          )}
          {successMessage && (
            <p
              role="status"
              className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
            >
              {successMessage}
            </p>
          )}

          {loading && reviews.length === 0 && (
            <p className="py-6 text-center text-sm text-slate-500">
              Loading reviews…
            </p>
          )}
          {!loading &&
            !errorMessage &&
            !reviewLoadError &&
            reviews.length === 0 && (
            <div className="rounded-2xl border border-dashed border-cyan-200 bg-white px-5 py-10 text-center text-sm text-slate-600">
              No reviews in this status.
            </div>
          )}

          <div className="grid gap-5">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-lg font-black text-blue-950">
                      {review.customer_name}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-amber-600">
                      {"★".repeat(review.rating)}
                      <span className="text-slate-200">
                        {"★".repeat(5 - review.rating)}
                      </span>
                      <span className="ml-2 text-xs font-medium text-slate-500">
                        {review.rating}/5
                      </span>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold capitalize text-slate-700">
                      {review.status}
                    </span>
                    {review.verified_booking && (
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                        Booking checked
                      </span>
                    )}
                  </div>
                </div>
                <p className="mt-4 text-xs text-slate-500">
                  {review.package_slug} ·{" "}
                  {new Intl.DateTimeFormat("en-IN", {
                    dateStyle: "medium",
                  }).format(new Date(review.created_at))}
                </p>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                  {review.review_text}
                </p>
                {review.customer_photo_url && (
                  <a
                    href={review.customer_photo_url}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    referrerPolicy="no-referrer"
                    className="mt-3 inline-block text-sm font-semibold text-cyan-800 underline underline-offset-2"
                  >
                    View submitted customer photo
                  </a>
                )}
                <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                  {review.status !== "approved" && (
                    <button
                      type="button"
                      disabled={busyReviewId === review.id}
                      onClick={() => void moderate(review, "approve")}
                      className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-800 disabled:opacity-50"
                    >
                      Approve
                    </button>
                  )}
                  {review.status !== "rejected" && (
                    <button
                      type="button"
                      disabled={busyReviewId === review.id}
                      onClick={() => void moderate(review, "reject")}
                      className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900 transition hover:bg-amber-100 disabled:opacity-50"
                    >
                      Reject
                    </button>
                  )}
                  {review.status === "approved" && (
                    <button
                      type="button"
                      disabled={busyReviewId === review.id}
                      onClick={() =>
                        void moderate(
                          review,
                          review.verified_booking ? "unverify" : "verify",
                        )
                      }
                      className="rounded-lg border border-cyan-300 bg-cyan-50 px-3 py-2 text-xs font-bold text-cyan-950 transition hover:bg-cyan-100 disabled:opacity-50"
                    >
                      {review.verified_booking
                        ? "Remove verified label"
                        : "Verify booking"}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busyReviewId === review.id}
                    onClick={() => void moderate(review, "delete")}
                    className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-800 transition hover:bg-rose-100 disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
