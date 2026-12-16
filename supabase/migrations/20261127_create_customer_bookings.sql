create table if not exists public.customer_bookings (
  id uuid primary key default gen_random_uuid(),
  booking_reference text not null unique,
  customer_name text not null check (
    char_length(btrim(customer_name)) between 2 and 100
  ),
  mobile_number text not null check (
    char_length(mobile_number) between 8 and 16
  ),
  email text check (email is null or char_length(email) <= 254),
  package_id text not null check (
    package_id in ('scuba', 'dinnerCruise', 'dudhsagar', 'southGoa')
  ),
  package_slug text not null check (
    package_slug in ('scuba-diving', 'dinner-cruise', 'dudhsagar', 'south-goa')
  ),
  package_name text not null check (char_length(package_name) <= 150),
  travel_date date not null,
  adults smallint not null check (adults between 1 and 30),
  children smallint not null check (children between 0 and 30),
  hotel_location text not null check (
    char_length(btrim(hotel_location)) between 2 and 150
  ),
  special_requests text check (
    special_requests is null or char_length(special_requests) <= 1000
  ),
  unit_price_paise bigint not null check (unit_price_paise > 0),
  total_amount_paise bigint not null check (total_amount_paise > 0),
  advance_amount_paise bigint not null check (advance_amount_paise >= 0),
  balance_amount_paise bigint not null check (balance_amount_paise >= 0),
  advance_received_paise bigint not null default 0 check (
    advance_received_paise between 0 and advance_amount_paise
  ),
  balance_received_paise bigint not null default 0 check (
    balance_received_paise between 0 and balance_amount_paise
  ),
  status text not null default 'pending' check (
    status in ('pending', 'confirmed', 'cancelled', 'completed')
  ),
  advance_payment_verified_at timestamptz,
  advance_payment_verified_by text,
  balance_payment_verified_at timestamptz,
  balance_payment_verified_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (total_amount_paise = advance_amount_paise + balance_amount_paise),
  check (adults + children between 1 and 30)
);

create index if not exists customer_bookings_created_at_idx
  on public.customer_bookings (created_at desc);

create index if not exists customer_bookings_travel_date_idx
  on public.customer_bookings (travel_date);

create index if not exists customer_bookings_package_id_idx
  on public.customer_bookings (package_id);

create index if not exists customer_bookings_mobile_number_idx
  on public.customer_bookings (mobile_number);

create index if not exists customer_bookings_customer_name_idx
  on public.customer_bookings (customer_name);

alter table public.customer_bookings enable row level security;

revoke all on public.customer_bookings from public, anon, authenticated;
grant all on public.customer_bookings to service_role;
