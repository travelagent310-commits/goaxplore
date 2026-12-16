"use client";

import type { Session } from "@supabase/supabase-js";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  bookingStatuses,
  type BookingRecord,
  type BookingStatus,
} from "../../../lib/booking-types";
import { packages } from "../../packages-data";
import { createClient as createSupabaseBrowserClient } from "../../../utils/supabase/client";

const supabase = createSupabaseBrowserClient();

const packageOptions = packages.map(({ id, name }) => ({ id, name }));

const statusNames: Record<BookingStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  cancelled: "Cancelled",
  completed: "Completed",
};

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

type Filters = {
  name: string;
  mobile: string;
  travelDate: string;
  packageId: string;
  status: string;
};

type BookingChanges = {
  status?: BookingStatus;
  advanceReceivedPaise?: number;
  balanceReceivedPaise?: number;
  paymentVerified?: boolean;
};

function formatCurrency(paise: number) {
  return currencyFormatter.format(paise / 100);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(
    new Date(`${value}T00:00:00`),
  );
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function rupeesInput(paise: number) {
  return (paise / 100).toFixed(2);
}

function amountInputToPaise(value: string) {
  if (!/^\d+(?:\.\d{1,2})?$/.test(value.trim())) return null;
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount < 0) return null;
  const paise = Math.round(amount * 100);
  return Number.isSafeInteger(paise) ? paise : null;
}

function BookingCard({
  booking,
  busy,
  onUpdate,
}: {
  booking: BookingRecord;
  busy: boolean;
  onUpdate: (id: string, changes: BookingChanges) => Promise<void>;
}) {
  const [status, setStatus] = useState<BookingStatus>(booking.status);
  const [advanceReceived, setAdvanceReceived] = useState(
    rupeesInput(booking.advance_received_paise),
  );
  const [balanceReceived, setBalanceReceived] = useState(
    rupeesInput(booking.balance_received_paise),
  );
  const [localError, setLocalError] = useState("");

  async function saveStatus() {
    setLocalError("");
    await onUpdate(booking.id, { status });
  }

  async function savePayments(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLocalError("");

    const advancePaise = amountInputToPaise(advanceReceived);
    const balancePaise = amountInputToPaise(balanceReceived);
    if (advancePaise === null || balancePaise === null) {
      setLocalError("Enter valid payment amounts with up to two decimals.");
      return;
    }
    if (advancePaise > booking.advance_amount_paise) {
      setLocalError("Advance received cannot exceed the advance due.");
      return;
    }
    if (balancePaise > booking.balance_amount_paise) {
      setLocalError("Balance received cannot exceed the remaining balance.");
      return;
    }
    if (
      !window.confirm(
        "Confirm that you personally verified these advance and balance payment amounts against the actual payment record.",
      )
    ) {
      return;
    }

    await onUpdate(booking.id, {
      advanceReceivedPaise: advancePaise,
      balanceReceivedPaise: balancePaise,
      paymentVerified: true,
    });
  }

  const totalReceived =
    booking.advance_received_paise + booking.balance_received_paise;
  const totalDue =
    booking.advance_amount_paise + booking.balance_amount_paise;
  const paymentStatus =
    booking.payment_status ??
    (totalReceived === 0
      ? "unpaid"
      : totalReceived >= totalDue
        ? "paid"
        : "partially_paid");
  const paymentStatusNames = {
    unpaid: "Unpaid",
    payment_pending: "Payment pending verification",
    partially_paid: "Partially paid",
    paid: "Paid",
  } as const;

  return (
    <article className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-extrabold tracking-[0.12em] text-cyan-700">
            BOOKING REFERENCE
          </p>
          <h2 className="mt-1 break-all text-lg font-black text-blue-950 sm:text-xl">
            {booking.booking_reference}
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Submitted {formatDateTime(booking.created_at)}
          </p>
        </div>
        <span className="rounded-full bg-cyan-50 px-3 py-1.5 text-xs font-extrabold text-blue-900">
          {statusNames[booking.status]}
        </span>
      </div>

      <div className="mt-5 grid gap-5 border-t border-slate-100 pt-5 md:grid-cols-2 xl:grid-cols-3">
        <section>
          <h3 className="text-sm font-extrabold text-blue-950">Customer</h3>
          <p className="mt-2 font-semibold text-slate-900">
            {booking.customer_name}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            <a href={`tel:${booking.mobile_number}`} className="underline">
              {booking.mobile_number}
            </a>
          </p>
          {booking.email && (
            <p className="mt-1 break-all text-sm text-slate-600">
              <a href={`mailto:${booking.email}`} className="underline">
                {booking.email}
              </a>
            </p>
          )}
        </section>
        <section>
          <h3 className="text-sm font-extrabold text-blue-950">Trip</h3>
          <p className="mt-2 text-sm font-semibold text-slate-900">
            {booking.package_name}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Travel date: {formatDate(booking.travel_date)}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {booking.adults} adults · {booking.children} children
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Hotel / location: {booking.hotel_location}
          </p>
          {booking.upi_transaction_reference && (
            <p className="mt-1 break-all text-sm text-slate-600">
              UPI reference:{" "}
              <span className="font-semibold text-slate-900">
                {booking.upi_transaction_reference}
              </span>
            </p>
          )}
        </section>
        <section>
          <h3 className="text-sm font-extrabold text-blue-950">Amount summary</h3>
          <dl className="mt-2 space-y-1.5 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-slate-600">Total</dt>
              <dd className="font-bold text-slate-900">
                {formatCurrency(booking.total_amount_paise)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-600">Advance due</dt>
              <dd className="font-semibold text-slate-900">
                {formatCurrency(booking.advance_amount_paise)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-600">Balance due</dt>
              <dd className="font-semibold text-slate-900">
                {formatCurrency(booking.balance_amount_paise)}
              </dd>
            </div>
            <div className="flex justify-between gap-3 border-t border-slate-100 pt-1.5">
              <dt className="text-slate-600">Verified received</dt>
              <dd className="font-bold text-emerald-800">
                {formatCurrency(totalReceived)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-600">Payment status</dt>
              <dd className="font-semibold text-blue-950">
                {paymentStatusNames[paymentStatus]}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-600">Outstanding</dt>
              <dd className="font-bold text-blue-950">
                {formatCurrency(Math.max(totalDue - totalReceived, 0))}
              </dd>
            </div>
          </dl>
        </section>
      </div>

      {booking.special_requests && (
        <section className="mt-5 rounded-xl bg-slate-50 p-4">
          <h3 className="text-xs font-extrabold uppercase tracking-wide text-slate-600">
            Special requests
          </h3>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-800">
            {booking.special_requests}
          </p>
        </section>
      )}

      <div className="mt-5 grid gap-5 border-t border-slate-100 pt-5 lg:grid-cols-2">
        <section>
          <h3 className="text-sm font-extrabold text-blue-950">Booking status</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            <label htmlFor={`status-${booking.id}`} className="sr-only">
              Change booking status
            </label>
            <select
              id={`status-${booking.id}`}
              value={status}
              onChange={(event) => setStatus(event.target.value as BookingStatus)}
              className="min-h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800"
            >
              {bookingStatuses.map((value) => (
                <option key={value} value={value}>
                  {statusNames[value]}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={busy || status === booking.status}
              onClick={() => void saveStatus()}
              className="min-h-11 rounded-xl bg-blue-900 px-4 text-sm font-bold text-white transition hover:bg-blue-950 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? "Saving…" : "Update status"}
            </button>
          </div>
          <p className="mt-2 text-xs leading-5 text-slate-500">
            Setting a status does not mark a payment as received.
          </p>
        </section>

        <form onSubmit={savePayments}>
          <h3 className="text-sm font-extrabold text-blue-950">
            Verify received payments
          </h3>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor={`advance-${booking.id}`}
                className="text-xs font-semibold text-slate-600"
              >
                Advance received (₹)
              </label>
              <input
                id={`advance-${booking.id}`}
                type="number"
                min="0"
                max={booking.advance_amount_paise / 100}
                step="0.01"
                inputMode="decimal"
                value={advanceReceived}
                onChange={(event) => setAdvanceReceived(event.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-200 px-3 text-sm"
              />
            </div>
            <div>
              <label
                htmlFor={`balance-${booking.id}`}
                className="text-xs font-semibold text-slate-600"
              >
                Balance received (₹)
              </label>
              <input
                id={`balance-${booking.id}`}
                type="number"
                min="0"
                max={booking.balance_amount_paise / 100}
                step="0.01"
                inputMode="decimal"
                value={balanceReceived}
                onChange={(event) => setBalanceReceived(event.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-200 px-3 text-sm"
              />
            </div>
          </div>
          {localError && (
            <p role="alert" className="mt-2 text-xs text-rose-700">
              {localError}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="mt-3 min-h-11 rounded-xl border border-emerald-200 bg-emerald-50 px-4 text-sm font-bold text-emerald-900 transition hover:bg-emerald-100 disabled:opacity-50"
          >
            {busy ? "Saving…" : "Save verified payment amounts"}
          </button>
          <p className="mt-2 text-xs leading-5 text-slate-500">
            Only record amounts you have verified. Each change is attributed to
            your admin account.
          </p>
        </form>
      </div>
    </article>
  );
}

export default function AdminBookings() {
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [filters, setFilters] = useState<Filters>({
    name: "",
    mobile: "",
    travelDate: "",
    packageId: "",
    status: "all",
  });
  const [appliedFilters, setAppliedFilters] = useState(filters);
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [result, setResult] = useState<{
    key: string;
    bookings: BookingRecord[];
    total: number;
    error: string;
  }>({ key: "", bookings: [], total: 0, error: "" });
  const [busyBookingId, setBusyBookingId] = useState("");

  const requestKey = useMemo(
    () =>
      session
        ? [
            session.access_token,
            page,
            appliedFilters.name,
            appliedFilters.mobile,
            appliedFilters.travelDate,
            appliedFilters.packageId,
            appliedFilters.status,
            refreshKey,
          ].join(":")
        : "",
    [appliedFilters, page, refreshKey, session],
  );
  const hasCurrentResult = result.key === requestKey;
  const bookings = hasCurrentResult ? result.bookings : [];
  const total = hasCurrentResult ? result.total : 0;
  const loadError = hasCurrentResult ? result.error : "";
  const loading = Boolean(session) && !hasCurrentResult;
  const pageCount = Math.max(1, Math.ceil(total / 50));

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
        error instanceof Error ? error.message : "Could not check the admin session.",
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
    const params = new URLSearchParams({ page: String(page) });
    for (const [key, value] of Object.entries(appliedFilters)) {
      if (value && !(key === "status" && value === "all")) {
        params.set(key, value);
      }
    }

    fetch(`/api/admin/bookings?${params.toString()}`, {
      headers: { Authorization: `Bearer ${session.access_token}` },
      cache: "no-store",
    })
      .then(async (response) => {
        const payload = (await response.json()) as {
          bookings?: BookingRecord[];
          total?: number;
          error?: string;
        };
        if (!response.ok) {
          throw new Error(payload.error ?? "Could not load bookings.");
        }
        return payload;
      })
      .then((payload) => {
        if (active) {
          setResult({
            key: requestKey,
            bookings: payload.bookings ?? [],
            total: payload.total ?? 0,
            error: "",
          });
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setResult({
            key: requestKey,
            bookings: [],
            total: 0,
            error:
              error instanceof Error ? error.message : "Could not load bookings.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [appliedFilters, page, refreshKey, requestKey, session]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    if (!supabase) return;

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) setErrorMessage(error.message);
  }

  async function signOut() {
    if (!supabase) return;
    setErrorMessage("");
    const { error } = await supabase.auth.signOut();
    if (error) setErrorMessage(error.message);
  }

  async function updateBooking(id: string, changes: BookingChanges) {
    if (!session) return;
    setBusyBookingId(id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const response = await fetch("/api/admin/bookings", {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id, ...changes }),
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(payload.error ?? "The booking could not be updated.");
      }
      setSuccessMessage("Booking record updated.");
      setRefreshKey((key) => key + 1);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "The booking could not be updated.",
      );
    } finally {
      setBusyBookingId("");
    }
  }

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppliedFilters({ ...filters });
    setPage(1);
    setRefreshKey((key) => key + 1);
  }

  if (!supabase) {
    return (
      <section className="rounded-3xl border border-amber-200 bg-amber-50 p-6 text-amber-950">
        <h2 className="text-xl font-black">Supabase is not configured</h2>
        <p className="mt-2 text-sm leading-6">
          Configure the Supabase URL, anon key, service-role key, and
          REVIEWS_ADMIN_EMAILS on the server before managing bookings.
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
          <label htmlFor="admin-email" className="mt-6 block text-sm font-bold">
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
          <label htmlFor="admin-password" className="mt-4 block text-sm font-bold">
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

          <form
            onSubmit={applyFilters}
            className="grid gap-4 rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"
          >
            <div>
              <label htmlFor="filter-name" className="text-xs font-bold text-slate-600">
                Customer name
              </label>
              <input
                id="filter-name"
                value={filters.name}
                onChange={(event) =>
                  setFilters({ ...filters, name: event.target.value })
                }
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-200 px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="filter-mobile" className="text-xs font-bold text-slate-600">
                Mobile number
              </label>
              <input
                id="filter-mobile"
                type="tel"
                value={filters.mobile}
                onChange={(event) =>
                  setFilters({ ...filters, mobile: event.target.value })
                }
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-200 px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="filter-date" className="text-xs font-bold text-slate-600">
                Travel date
              </label>
              <input
                id="filter-date"
                type="date"
                value={filters.travelDate}
                onChange={(event) =>
                  setFilters({ ...filters, travelDate: event.target.value })
                }
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-200 px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="filter-package" className="text-xs font-bold text-slate-600">
                Package
              </label>
              <select
                id="filter-package"
                value={filters.packageId}
                onChange={(event) =>
                  setFilters({ ...filters, packageId: event.target.value })
                }
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
              >
                <option value="">All packages</option>
                {packageOptions.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="filter-status" className="text-xs font-bold text-slate-600">
                Status
              </label>
              <select
                id="filter-status"
                value={filters.status}
                onChange={(event) =>
                  setFilters({ ...filters, status: event.target.value })
                }
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
              >
                <option value="all">All statuses</option>
                {bookingStatuses.map((value) => (
                  <option key={value} value={value}>
                    {statusNames[value]}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="min-h-11 self-end rounded-xl bg-blue-900 px-4 text-sm font-bold text-white transition hover:bg-blue-950"
            >
              Search
            </button>
          </form>

          {errorMessage && (
            <p
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-6 text-rose-900"
            >
              {errorMessage}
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
          {loadError && (
            <p
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-6 text-rose-900"
            >
              {loadError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
            <p>
              {loading ? "Loading bookings…" : `${total} booking${total === 1 ? "" : "s"}`}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((value) => Math.max(1, value - 1))}
                className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 font-semibold disabled:opacity-50"
              >
                Previous
              </button>
              <span>
                Page {page} of {pageCount}
              </span>
              <button
                type="button"
                disabled={page >= pageCount || loading}
                onClick={() => setPage((value) => value + 1)}
                className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 font-semibold disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>

          {!loading && !loadError && bookings.length === 0 && (
            <div className="rounded-2xl border border-dashed border-cyan-200 bg-white px-5 py-10 text-center text-sm text-slate-600">
              No bookings match these filters.
            </div>
          )}
          <div className="grid gap-5">
            {bookings.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                busy={busyBookingId === booking.id}
                onUpdate={updateBooking}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
