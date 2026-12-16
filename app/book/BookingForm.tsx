"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, type FormEvent } from "react";
import { formatPackagePrice, packages } from "../packages-data";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const existingBookingLabels: Record<string, string> = {
  scuba: "Scuba Diving & Water Sports",
  dinnerCruise: "Luxury Dinner Cruise",
  dudhsagar: "Dudhsagar Waterfall",
  southGoa: "South Goa Sightseeing",
};

const bookingPackages = packages.map((item) => ({
  ...item,
  name: existingBookingLabels[item.id] ?? item.name,
}));

const inputClassName =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100";

function getLocalDateString() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function formatCurrency(amount: number) {
  return currencyFormatter.format(amount);
}

export default function BookingForm({
  initialPackageId,
  initialIdempotencyKey,
}: {
  initialPackageId?: string;
  initialIdempotencyKey: string;
}) {
  const [fullName, setFullName] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [email, setEmail] = useState("");
  const [packageId, setPackageId] = useState(initialPackageId ?? "");
  const [idempotencyKey, setIdempotencyKey] = useState(initialIdempotencyKey);
  const [travelDate, setTravelDate] = useState("");
  const [adults, setAdults] = useState(() => {
    const minimumPeople = bookingPackages.find(
      (item) => item.id === initialPackageId,
    )?.minimumBookingPeople;
    return String(minimumPeople ?? 1);
  });
  const [children, setChildren] = useState("0");
  const [hotelLocation, setHotelLocation] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [upiTransactionReference, setUpiTransactionReference] = useState("");
  const [nameError, setNameError] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [dateError, setDateError] = useState("");
  const [guestError, setGuestError] = useState("");
  const [reviewed, setReviewed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitted, setSubmitted] = useState<{
    bookingReference: string;
    whatsappUrl: string;
  } | null>(null);

  const selectedPackage = bookingPackages.find(
    (item) => item.id === packageId,
  );
  const minimumPeople = selectedPackage?.minimumBookingPeople ?? 1;
  const adultCount = Number(adults) || 0;
  const childCount = Number(children) || 0;
  const personCount = adultCount + childCount;
  const totalAmount = selectedPackage
    ? selectedPackage.price * personCount
    : 0;
  const advanceAmount = Math.round(totalAmount * 20) / 100;
  const remainingAmount = totalAmount - advanceAmount;

  function refreshIdempotencyKey() {
    setIdempotencyKey(crypto.randomUUID());
  }

  function handleReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setReviewed(false);
    setSubmitError("");
    setNameError("");
    setPhoneError("");
    setDateError("");
    setGuestError("");

    if (!event.currentTarget.reportValidity()) return;

    if (fullName.trim().length < 2) {
      setNameError("Please enter your full name.");
      return;
    }

    if (travelDate < getLocalDateString()) {
      setDateError("Choose today or a future date.");
      return;
    }

    const normalizedNumber = whatsappNumber.replace(/[\s().-]/g, "");
    if (!/^\+?[1-9]\d{7,14}$/.test(normalizedNumber)) {
      setPhoneError("Enter a valid WhatsApp number, including country code if needed.");
      return;
    }

    if (personCount < minimumPeople) {
      setGuestError(
        `This package requires a minimum booking of ${minimumPeople} people.`,
      );
      return;
    }

    setReviewed(true);
  }

  async function handleBookingSubmit(event: FormEvent<HTMLFormElement>) {
    if (!reviewed) {
      handleReview(event);
      return;
    }

    event.preventDefault();
    setSubmitError("");
    setSaving(true);

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify({
          fullName,
          whatsappNumber,
          email,
          package: packageId,
          packageTierId: null,
          idempotencyKey,
          travelDate,
          adults,
          children,
          hotelLocation,
          specialRequests,
          upiTransactionReference,
        }),
      });
      const result = (await response.json()) as {
        bookingReference?: string;
        whatsappUrl?: string;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(result.error ?? "Your booking request could not be saved.");
      }
      if (!result.bookingReference || !result.whatsappUrl) {
        throw new Error("The booking service returned an incomplete response.");
      }

      setSubmitted({
        bookingReference: result.bookingReference,
        whatsappUrl: result.whatsappUrl,
      });
      setReviewed(false);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Your booking request could not be saved. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-cyan-50 via-slate-50 to-white text-slate-900">
      <header className="border-b border-slate-200/80 bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="text-xl font-black tracking-tight sm:text-2xl">
            GOA<span className="text-cyan-500">X</span>PLORE
          </Link>
          <Link
            href="/#packages"
            className="rounded-full border border-cyan-200 bg-white px-4 py-2 text-sm font-bold text-blue-900 transition hover:border-cyan-400 hover:bg-cyan-50"
          >
            Back to packages
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="mx-auto mb-9 max-w-3xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-white px-4 py-2 text-xs font-extrabold tracking-[0.16em] text-cyan-800 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-cyan-500" />
            PLAN YOUR GOA EXPERIENCE
          </p>
          <h1 className="mt-5 text-3xl font-black tracking-tight text-blue-950 sm:text-4xl md:text-5xl">
            Let&apos;s plan your
            <span className="block text-cyan-600">Goa getaway.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Share a few trip details to see your estimated package total,
            advance, and remaining balance.
          </p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(20rem,0.85fr)] lg:gap-8">
          <form
            id="customer-booking-form"
            method="post"
            action="/api/bookings"
            onSubmit={handleBookingSubmit}
            className="rounded-3xl border border-white bg-white p-5 shadow-[0_20px_60px_-32px_rgba(15,55,90,0.35)] ring-1 ring-slate-900/5 sm:p-8"
          >
            <input
              type="hidden"
              name="idempotencyKey"
              value={idempotencyKey}
            />
            <div className="mb-7">
              <p className="text-xs font-extrabold tracking-[0.16em] text-cyan-700">
                YOUR DETAILS
              </p>
              <h2 className="mt-2 text-2xl font-black tracking-tight text-blue-950">
                Booking information
              </h2>
            </div>

            <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
              <div
                aria-hidden="true"
                className="absolute -left-[9999px] h-px w-px overflow-hidden"
              >
                <label htmlFor="website">Leave this field empty</label>
                <input
                  id="website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="full-name"
                  className="text-sm font-bold text-slate-800"
                >
                  Customer Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="full-name"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(event) => {
                    setFullName(event.target.value);
                    refreshIdempotencyKey();
                    setNameError("");
                    setReviewed(false);
                  }}
                  className={inputClassName}
                  placeholder="Enter your full name"
                  aria-invalid={Boolean(nameError)}
                  aria-describedby={nameError ? "name-error" : undefined}
                />
                {nameError && (
                  <p id="name-error" className="mt-2 text-sm text-rose-600">
                    {nameError}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="whatsapp-number"
                  className="text-sm font-bold text-slate-800"
                >
                  WhatsApp Mobile Number{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  id="whatsapp-number"
                  name="whatsappNumber"
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  required
                  value={whatsappNumber}
                  onChange={(event) => {
                    setWhatsappNumber(event.target.value);
                    refreshIdempotencyKey();
                    setPhoneError("");
                    setReviewed(false);
                  }}
                  className={inputClassName}
                  placeholder="+91 98765 43210"
                  aria-invalid={Boolean(phoneError)}
                  aria-describedby={phoneError ? "phone-error" : undefined}
                />
                {phoneError && (
                  <p id="phone-error" className="mt-2 text-sm text-rose-600">
                    {phoneError}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="email"
                  className="text-sm font-bold text-slate-800"
                >
                  Email Address{" "}
                  <span className="font-normal text-slate-500">(optional)</span>
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    refreshIdempotencyKey();
                    setReviewed(false);
                  }}
                  className={inputClassName}
                  placeholder="you@example.com"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="package"
                  className="text-sm font-bold text-slate-800"
                >
                  Select Package <span className="text-rose-500">*</span>
                </label>
                <select
                  id="package"
                  name="package"
                  required
                  value={packageId}
                  onChange={(event) => {
                    const nextPackageId = event.target.value;
                    const nextMinimumPeople =
                      bookingPackages.find((item) => item.id === nextPackageId)
                        ?.minimumBookingPeople ?? 1;
                    setPackageId(nextPackageId);
                    if (adultCount + childCount < nextMinimumPeople) {
                      setAdults(String(Math.max(1, nextMinimumPeople - childCount)));
                    }
                    refreshIdempotencyKey();
                    setGuestError("");
                    setReviewed(false);
                  }}
                  className={inputClassName}
                >
                  <option value="" disabled>
                    Choose your Goa experience
                  </option>
                  {bookingPackages.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} — {formatPackagePrice(item.price)} / person
                    </option>
                  ))}
                </select>
                {selectedPackage && (
                  <p className="mt-2 text-xs text-slate-500">
                    Selected package rate:{" "}
                    <span className="font-bold text-blue-900">
                      {formatPackagePrice(selectedPackage.price)} per person
                    </span>
                    {selectedPackage.minimumBookingPeople && (
                      <span>
                        {" "}
                        · Minimum {selectedPackage.minimumBookingPeople} people
                      </span>
                    )}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="travel-date"
                  className="text-sm font-bold text-slate-800"
                >
                  Travel Date <span className="text-rose-500">*</span>
                </label>
                <input
                  id="travel-date"
                  name="travelDate"
                  type="date"
                  required
                  value={travelDate}
                  onChange={(event) => {
                    setTravelDate(event.target.value);
                    refreshIdempotencyKey();
                    setDateError("");
                    setReviewed(false);
                  }}
                  className={inputClassName}
                  aria-invalid={Boolean(dateError)}
                  aria-describedby={dateError ? "date-error" : undefined}
                />
                {dateError && (
                  <p id="date-error" className="mt-2 text-sm text-rose-600">
                    {dateError}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="adults"
                    className="text-sm font-bold text-slate-800"
                  >
                    Adults <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="adults"
                    name="adults"
                    type="number"
                    inputMode="numeric"
                    min="1"
                    step="1"
                    required
                    value={adults}
                    onChange={(event) => {
                      setAdults(event.target.value);
                      refreshIdempotencyKey();
                      setGuestError("");
                      setReviewed(false);
                    }}
                    className={inputClassName}
                  />
                </div>
                <div>
                  <label
                    htmlFor="children"
                    className="text-sm font-bold text-slate-800"
                  >
                    Children <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="children"
                    name="children"
                    type="number"
                    inputMode="numeric"
                    min="0"
                    step="1"
                    required
                    value={children}
                    onChange={(event) => {
                      setChildren(event.target.value);
                      refreshIdempotencyKey();
                      setGuestError("");
                      setReviewed(false);
                    }}
                    className={inputClassName}
                  />
                </div>
              </div>
              {guestError && (
                <p
                  role="alert"
                  className="sm:col-span-2 -mt-2 text-sm text-rose-600"
                >
                  {guestError}
                </p>
              )}

              <div className="sm:col-span-2">
                <label
                  htmlFor="hotel-location"
                  className="text-sm font-bold text-slate-800"
                >
                  {packageId === "goaHoliday"
                    ? "Pickup Location (Railway Station / Airport / Bus Stand)"
                    : "Hotel Name / Location"}{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  id="hotel-location"
                  name="hotelLocation"
                  type="text"
                  autoComplete="hotel"
                  required
                  minLength={2}
                  maxLength={150}
                  value={hotelLocation}
                  onChange={(event) => {
                    setHotelLocation(event.target.value);
                    refreshIdempotencyKey();
                    setReviewed(false);
                  }}
                  className={inputClassName}
                  placeholder={
                    packageId === "goaHoliday"
                      ? "Enter your arrival pickup location"
                      : "Hotel name or area in Goa"
                  }
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="special-requests"
                  className="text-sm font-bold text-slate-800"
                >
                  Special Requests{" "}
                  <span className="font-normal text-slate-500">(optional)</span>
                </label>
                <textarea
                  id="special-requests"
                  name="specialRequests"
                  rows={4}
                  maxLength={1000}
                  value={specialRequests}
                  onChange={(event) => {
                    setSpecialRequests(event.target.value);
                    refreshIdempotencyKey();
                    setReviewed(false);
                  }}
                  className={`${inputClassName} resize-y`}
                  placeholder="Anything else you'd like us to know?"
                />
              </div>

              {selectedPackage && (
                <div className="sm:col-span-2 grid gap-5 rounded-2xl border border-cyan-100 bg-cyan-50/60 p-4 sm:grid-cols-[minmax(10rem,12rem)_minmax(0,1fr)] sm:items-center">
                  <div className="mx-auto w-full max-w-[12rem] rounded-2xl bg-white p-3 shadow-sm">
                    <Image
                      src="/images/goa-upi-qr.webp"
                      alt="Google Pay UPI QR code for GoaXplore advance payment"
                      width={420}
                      height={560}
                      sizes="(max-width: 640px) 70vw, 192px"
                      className="h-auto w-full"
                    />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold tracking-[0.14em] text-cyan-700">
                      PAY 20% ADVANCE
                    </p>
                    <p className="mt-1 text-2xl font-black text-blue-950">
                      {formatCurrency(advanceAmount)}
                    </p>
                    <p className="mt-2 text-sm font-semibold text-slate-800">
                      UPI ID:{" "}
                      <span className="break-all">travelagent310-2@oksbi</span>
                    </p>
                    <p className="mt-2 text-xs leading-5 text-slate-600">
                      Scan and pay the exact advance amount. Payment will be
                      manually verified before your booking is confirmed.
                    </p>
                    <label
                      htmlFor="upi-transaction-reference"
                      className="mt-4 block text-sm font-bold text-slate-800"
                    >
                      UPI Transaction / Reference ID{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="upi-transaction-reference"
                      name="upiTransactionReference"
                      type="text"
                      required
                      minLength={6}
                      maxLength={100}
                      value={upiTransactionReference}
                      onChange={(event) => {
                        setUpiTransactionReference(event.target.value);
                        refreshIdempotencyKey();
                        setReviewed(false);
                      }}
                      className={inputClassName}
                      placeholder="Enter the UTR or transaction ID"
                    />
                    <p className="mt-2 text-xs leading-5 text-amber-900">
                      Submitting a reference ID does not confirm payment.
                      GoaXplore will verify it manually.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {submitError && (
              <p
                role="alert"
                className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-6 text-rose-900"
              >
                {submitError}
              </p>
            )}

            <button
              type="submit"
              disabled={saving || Boolean(submitted)}
              className="mt-7 flex min-h-14 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-cyan-600 to-blue-800 px-5 py-4 text-sm font-extrabold text-white shadow-lg shadow-blue-900/20 transition duration-300 hover:-translate-y-0.5 hover:from-cyan-700 hover:to-blue-950 hover:shadow-xl active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-600"
            >
              {saving
                ? "Saving booking request…"
                : submitted
                  ? "Booking Request Saved"
                  : reviewed
                    ? "Submit Booking Request"
                    : "Review Booking Summary"}
            </button>
            <p className="mt-3 text-center text-xs text-slate-500">
              No online payment is taken. Your request is not confirmed until
              GoaXplore verifies availability.
            </p>
          </form>

          <aside className="space-y-5 lg:sticky lg:top-6">
            <section
              aria-labelledby="estimate-heading"
              className="overflow-hidden rounded-3xl bg-gradient-to-br from-blue-950 via-blue-900 to-cyan-900 p-6 text-white shadow-[0_24px_70px_-30px_rgba(8,47,73,0.7)] sm:p-7"
            >
              <p className="text-xs font-extrabold tracking-[0.16em] text-cyan-200">
                LIVE ESTIMATE
              </p>
              <h2
                id="estimate-heading"
                className="mt-3 text-3xl font-black tracking-tight sm:text-4xl"
              >
                {selectedPackage
                  ? formatCurrency(totalAmount)
                  : "Choose a package"}
              </h2>
              <p className="mt-2 text-sm text-blue-100">
                {selectedPackage
                  ? `${selectedPackage.name} · ${personCount} ${
                      personCount === 1 ? "person" : "people"
                    }`
                  : "Your trip estimate will appear here."}
              </p>

              <div className="my-6 h-px bg-white/15" />

              <dl className="space-y-4 text-sm">
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-blue-100">Package price / person</dt>
                  <dd className="text-right font-bold">
                    {selectedPackage
                      ? formatPackagePrice(selectedPackage.price)
                      : "—"}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-blue-100">Guests</dt>
                  <dd className="text-right font-bold">
                    {adultCount} adults · {childCount} children
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-blue-100">Advance payment (20%)</dt>
                  <dd className="text-right font-bold text-cyan-200">
                    {selectedPackage ? formatCurrency(advanceAmount) : "—"}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-blue-100">Remaining 80% payable in Goa</dt>
                  <dd className="text-right font-bold">
                    {selectedPackage ? formatCurrency(remainingAmount) : "—"}
                  </dd>
                </div>
              </dl>

              <p className="mt-6 rounded-xl border border-white/10 bg-white/5 p-3 text-xs leading-5 text-blue-100">
                Estimate applies the listed per-person rate to each adult and
                child. Any child-specific price will be verified by GoaXplore.
              </p>
            </section>

            {submitted && (
              <section
                aria-labelledby="saved-booking-heading"
                className="rounded-3xl border border-emerald-200 bg-emerald-50 p-6 shadow-sm sm:p-7"
              >
                <p className="text-xs font-extrabold tracking-[0.16em] text-emerald-800">
                  REQUEST SAVED
                </p>
                <h2
                  id="saved-booking-heading"
                  className="mt-2 text-xl font-black text-blue-950"
                >
                  Booking request received
                </h2>
                <p className="mt-3 text-sm leading-6 text-slate-700">
                  Reference:{" "}
                  <span className="font-extrabold text-blue-950">
                    {submitted.bookingReference}
                  </span>
                </p>
                <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-950">
                  This request is pending. Your booking is not confirmed and no
                  payment has been received.
                </p>
                <a
                  href={submitted.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-[#128C7E] px-5 py-4 text-center text-sm font-extrabold text-white shadow-lg transition duration-300 hover:-translate-y-0.5 hover:bg-[#0f766e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                >
                  <span aria-hidden="true">↗</span>
                  Share Booking Details on WhatsApp
                </a>
                <p className="mt-3 text-center text-xs leading-5 text-emerald-950">
                  WhatsApp opens a prepared message to +91 9140405462. You must
                  send it yourself.
                </p>
              </section>
            )}

            {reviewed && selectedPackage && (
              <section
                aria-labelledby="review-heading"
                className="rounded-3xl border border-cyan-100 bg-white p-6 shadow-[0_18px_50px_-30px_rgba(15,55,90,0.45)] sm:p-7"
              >
                <p className="text-xs font-extrabold tracking-[0.16em] text-cyan-700">
                  READY TO ENQUIRE
                </p>
                <h2
                  id="review-heading"
                  className="mt-2 text-xl font-black text-blue-950"
                >
                  Booking summary
                </h2>
                <dl className="mt-5 space-y-3 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Name</dt>
                    <dd className="text-right font-semibold text-slate-900">
                      {fullName.trim()}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">WhatsApp</dt>
                    <dd className="text-right font-semibold text-slate-900">
                      {whatsappNumber.trim()}
                    </dd>
                  </div>
                  {email.trim() && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-500">Email</dt>
                      <dd className="max-w-[65%] break-all text-right font-semibold text-slate-900">
                        {email.trim()}
                      </dd>
                    </div>
                  )}
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Package</dt>
                    <dd className="text-right font-semibold text-slate-900">
                      {selectedPackage.name}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Hotel / location</dt>
                    <dd className="max-w-[65%] text-right font-semibold text-slate-900">
                      {hotelLocation.trim()}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Travel date</dt>
                    <dd className="text-right font-semibold text-slate-900">
                      {new Intl.DateTimeFormat("en-IN", {
                        dateStyle: "long",
                      }).format(new Date(`${travelDate}T00:00:00`))}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Travellers</dt>
                    <dd className="text-right font-semibold text-slate-900">
                      {adultCount} adults, {childCount} children
                    </dd>
                  </div>
                  {specialRequests.trim() && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-500">Requests</dt>
                      <dd className="max-w-[65%] text-right font-semibold text-slate-900">
                        {specialRequests.trim()}
                      </dd>
                    </div>
                  )}
                  <div className="border-t border-slate-100 pt-3">
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-500">Estimated total</dt>
                      <dd className="font-bold text-blue-950">
                        {formatCurrency(totalAmount)}
                      </dd>
                    </div>
                    <div className="mt-2 flex justify-between gap-4">
                      <dt className="text-slate-500">Estimated advance (20%)</dt>
                      <dd className="font-bold text-cyan-700">
                        {formatCurrency(advanceAmount)}
                      </dd>
                    </div>
                    <div className="mt-2 flex justify-between gap-4">
                      <dt className="text-slate-500">
                        Balance payable in Goa
                      </dt>
                      <dd className="font-bold text-blue-950">
                        {formatCurrency(remainingAmount)}
                      </dd>
                    </div>
                  </div>
                </dl>

                <p className="mt-5 rounded-xl bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
                  Review these details before submitting. This is a booking
                  request only; it is not confirmed and no payment has been
                  received.
                </p>
                <button
                  type="submit"
                  form="customer-booking-form"
                  disabled={saving}
                  className="mt-5 flex min-h-14 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-cyan-600 to-blue-800 px-5 py-4 text-center text-sm font-extrabold text-white shadow-lg transition duration-300 hover:-translate-y-0.5 hover:from-cyan-700 hover:to-blue-950 disabled:cursor-wait disabled:opacity-70"
                >
                  {saving ? "Saving booking request…" : "Submit Booking Request"}
                </button>
              </section>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
