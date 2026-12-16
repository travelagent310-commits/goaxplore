import { packages } from "../app/packages-data";
import type { BookingAmounts, BookingSubmission } from "./booking-types";

type ValidationResult =
  | { valid: true; submission: BookingSubmission; amounts: BookingAmounts; package: (typeof packages)[number] }
  | { valid: false; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function getString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function parseInteger(value: unknown) {
  if (typeof value === "number" && Number.isInteger(value)) return value;
  if (typeof value === "string" && /^\d+$/.test(value)) return Number(value);
  return null;
}

function getGoaDateString() {
  return new Date(Date.now() + 330 * 60 * 1000).toISOString().slice(0, 10);
}

export function calculateBookingAmounts(
  priceRupees: number,
  adults: number,
  children: number,
): BookingAmounts {
  const unitPricePaise = Math.round(priceRupees * 100);
  const totalAmountPaise = unitPricePaise * (adults + children);
  const advanceAmountPaise = Math.round((totalAmountPaise * 20) / 100);

  return {
    unitPricePaise,
    totalAmountPaise,
    advanceAmountPaise,
    balanceAmountPaise: totalAmountPaise - advanceAmountPaise,
  };
}

export function validateBookingSubmission(input: unknown): ValidationResult {
  if (!isRecord(input)) {
    return { valid: false, error: "Booking details are invalid." };
  }

  if (getString(input.website)) {
    return { valid: false, error: "Booking details could not be accepted." };
  }

  const customerName = getString(input.fullName);
  if (customerName.length < 2 || customerName.length > 100) {
    return {
      valid: false,
      error: "Name must be between 2 and 100 characters.",
    };
  }

  const rawPhone = getString(input.whatsappNumber);
  const whatsappNumber = rawPhone.replace(/[\s().-]/g, "");
  if (!/^\+?[1-9]\d{7,14}$/.test(whatsappNumber)) {
    return { valid: false, error: "Enter a valid WhatsApp mobile number." };
  }

  const rawEmail = getString(input.email);
  if (
    rawEmail.length > 254 ||
    (rawEmail !== "" &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail))
  ) {
    return { valid: false, error: "Enter a valid email address." };
  }

  const packageId = getString(input.package);
  const selectedPackage = packages.find((item) => item.id === packageId);
  if (!selectedPackage) {
    return { valid: false, error: "Choose a valid GoaXplore package." };
  }

  const rawPackageTierId = getString(input.packageTierId);
  if (
    rawPackageTierId &&
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      rawPackageTierId,
    )
  ) {
    return { valid: false, error: "Choose a valid package tier." };
  }

  const travelDate = getString(input.travelDate);
  const parsedDate = new Date(`${travelDate}T00:00:00.000Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(travelDate) ||
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== travelDate ||
    travelDate < getGoaDateString()
  ) {
    return { valid: false, error: "Choose a valid current or future travel date." };
  }

  const adults = parseInteger(input.adults);
  const children = parseInteger(input.children);
  if (adults === null || adults < 1 || adults > 30) {
    return { valid: false, error: "Enter between 1 and 30 adults." };
  }
  if (children === null || children < 0 || children > 30) {
    return { valid: false, error: "Enter between 0 and 30 children." };
  }
  if (adults + children > 30) {
    return { valid: false, error: "A booking can include at most 30 guests." };
  }
  if (
    selectedPackage.minimumBookingPeople &&
    adults + children < selectedPackage.minimumBookingPeople
  ) {
    return {
      valid: false,
      error: `This package requires a minimum booking of ${selectedPackage.minimumBookingPeople} people.`,
    };
  }

  const hotelLocation = getString(input.hotelLocation);
  if (hotelLocation.length < 2 || hotelLocation.length > 150) {
    return {
      valid: false,
      error: "Hotel name or location must be between 2 and 150 characters.",
    };
  }

  const rawSpecialRequests = getString(input.specialRequests);
  if (rawSpecialRequests.length > 1000) {
    return {
      valid: false,
      error: "Special requests must be 1,000 characters or fewer.",
    };
  }

  const upiTransactionReference = getString(input.upiTransactionReference);
  if (
    upiTransactionReference.length < 6 ||
    upiTransactionReference.length > 100
  ) {
    return {
      valid: false,
      error: "Enter a valid UPI transaction or reference ID.",
    };
  }

  const submission: BookingSubmission = {
    customerName,
    whatsappNumber,
    email: rawEmail ? rawEmail.toLowerCase() : null,
    packageId,
    packageTierId: rawPackageTierId || null,
    travelDate,
    adults,
    children,
    hotelLocation,
    specialRequests: rawSpecialRequests || null,
    upiTransactionReference,
  };

  return {
    valid: true,
    submission,
    package: selectedPackage,
    amounts: calculateBookingAmounts(
      selectedPackage.price,
      adults,
      children,
    ),
  };
}
