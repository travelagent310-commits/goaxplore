export const bookingStatuses = [
  "pending",
  "confirmed",
  "cancelled",
  "completed",
] as const;

export type BookingStatus = (typeof bookingStatuses)[number];
export type BookingPaymentStatus =
  | "unpaid"
  | "payment_pending"
  | "partially_paid"
  | "paid";

export type BookingRecord = {
  id: string;
  booking_reference: string;
  customer_name: string;
  mobile_number: string;
  email: string | null;
  package_id: string;
  package_slug: string;
  package_name: string;
  travel_date: string;
  adults: number;
  children: number;
  hotel_location: string;
  special_requests: string | null;
  unit_price_paise: number;
  total_amount_paise: number;
  advance_amount_paise: number;
  balance_amount_paise: number;
  advance_received_paise: number;
  balance_received_paise: number;
  status: BookingStatus;
  payment_status?: BookingPaymentStatus;
  created_at: string;
  updated_at: string;
  advance_payment_verified_at: string | null;
  advance_payment_verified_by: string | null;
  balance_payment_verified_at: string | null;
  balance_payment_verified_by: string | null;
  upi_transaction_reference?: string | null;
};

export type BookingSubmission = {
  customerName: string;
  whatsappNumber: string;
  email: string | null;
  packageId: string;
  packageTierId: string | null;
  travelDate: string;
  adults: number;
  children: number;
  hotelLocation: string;
  specialRequests: string | null;
  upiTransactionReference: string;
};

export type BookingAmounts = {
  unitPricePaise: number;
  totalAmountPaise: number;
  advanceAmountPaise: number;
  balanceAmountPaise: number;
};
