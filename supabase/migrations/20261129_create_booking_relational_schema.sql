create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null check (
    char_length(btrim(customer_name)) between 2 and 100
  ),
  mobile_number text not null unique check (
    mobile_number ~ '^\+?[1-9][0-9]{7,14}$'
  ),
  email text check (
    email is null or char_length(email) <= 254
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.travel_packages (
  id text primary key,
  slug text not null unique,
  name text not null check (char_length(name) between 2 and 150),
  category text not null check (char_length(category) between 2 and 80),
  description text not null,
  unit_price_paise bigint not null check (unit_price_paise > 0),
  currency text not null default 'INR' check (currency = 'INR'),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.travel_packages (
  id,
  slug,
  name,
  category,
  description,
  unit_price_paise
)
values
  (
    'scuba',
    'scuba-diving',
    'Scuba Diving & Water Sports Combo',
    'OCEAN ADVENTURE',
    'Dive into Goa''s vibrant underwater world, then make a splash with an action-packed lineup of water sports.',
    249900
  ),
  (
    'dinnerCruise',
    'dinner-cruise',
    'Luxury Dinner Cruise',
    'NIGHTLIFE EXPERIENCE',
    'Watch the sunset over the Mandovi as you enjoy a memorable evening of dining, music and river views.',
    149900
  ),
  (
    'dudhsagar',
    'dudhsagar',
    'Dudhsagar Waterfall Trip',
    'NATURE & EXPLORATION',
    'Journey into Goa''s lush hinterland to experience the spectacular cascades of Dudhsagar Falls.',
    199900
  ),
  (
    'southGoa',
    'south-goa',
    'South Goa Sightseeing Tour',
    'COASTAL DISCOVERY',
    'Discover South Goa''s beautiful beaches, heritage, culture and peaceful coastal scenery.',
    99900
  )
on conflict (id) do nothing;

create table if not exists public.package_tiers (
  id uuid primary key default gen_random_uuid(),
  package_id text not null references public.travel_packages(id) on delete cascade,
  tier_code text not null check (tier_code in ('basic', 'premium', 'luxury')),
  name text not null,
  description text,
  price_paise bigint check (price_paise is null or price_paise > 0),
  inclusions jsonb not null default '[]'::jsonb check (
    jsonb_typeof(inclusions) = 'array'
  ),
  bookable boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (package_id, tier_code),
  check (not bookable or price_paise is not null)
);

insert into public.package_tiers (package_id, tier_code, name)
select
  travel_packages.id,
  tier.tier_code,
  tier.tier_name || ' ' || travel_packages.name
from public.travel_packages
cross join (
  values
    ('basic', 'Basic'),
    ('premium', 'Premium'),
    ('luxury', 'Luxury')
) as tier(tier_code, tier_name)
on conflict (package_id, tier_code) do nothing;

alter table public.customer_bookings
  add column if not exists customer_id uuid references public.customers(id) on delete set null,
  add column if not exists package_tier_id uuid references public.package_tiers(id) on delete set null,
  add column if not exists idempotency_key uuid,
  add column if not exists request_fingerprint text,
  add column if not exists payment_status text not null default 'unpaid';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'customer_bookings_package_id_travel_packages_fkey'
      and conrelid = 'public.customer_bookings'::regclass
  ) then
    alter table public.customer_bookings
      add constraint customer_bookings_package_id_travel_packages_fkey
      foreign key (package_id) references public.travel_packages(id);
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'customer_bookings_payment_status_check'
      and conrelid = 'public.customer_bookings'::regclass
  ) then
    alter table public.customer_bookings
      add constraint customer_bookings_payment_status_check
      check (payment_status in ('unpaid', 'partially_paid', 'paid'));
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'customer_bookings_request_fingerprint_check'
      and conrelid = 'public.customer_bookings'::regclass
  ) then
    alter table public.customer_bookings
      add constraint customer_bookings_request_fingerprint_check
      check (
        request_fingerprint is null
        or request_fingerprint ~ '^[0-9a-f]{64}$'
      );
  end if;
end
$$;

create unique index if not exists customer_bookings_idempotency_key_uidx
  on public.customer_bookings (idempotency_key)
  where idempotency_key is not null;

create index if not exists customer_bookings_customer_id_idx
  on public.customer_bookings (customer_id);

create table if not exists public.booking_members (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.customer_bookings(id) on delete cascade,
  member_number smallint not null check (member_number between 1 and 30),
  member_type text not null check (member_type in ('adult', 'child')),
  member_name text check (
    member_name is null or char_length(member_name) between 2 and 100
  ),
  created_at timestamptz not null default now(),
  unique (booking_id, member_number)
);

insert into public.customers (customer_name, mobile_number, email)
select distinct on (normalized.mobile_number)
  b.customer_name,
  normalized.mobile_number,
  b.email
from public.customer_bookings as b
cross join lateral (
  select regexp_replace(b.mobile_number, '[[:space:]().-]', '', 'g') as mobile_number
) as normalized
where normalized.mobile_number ~ '^\+?[1-9][0-9]{7,14}$'
order by normalized.mobile_number, b.created_at desc
on conflict (mobile_number) do nothing;

update public.customer_bookings as b
set customer_id = c.id
from public.customers as c
where b.customer_id is null
  and c.mobile_number = regexp_replace(b.mobile_number, '[[:space:]().-]', '', 'g');

insert into public.booking_members (booking_id, member_number, member_type)
select booking.id, members.member_number, members.member_type
from public.customer_bookings as booking
cross join lateral (
  select
    guest_number::smallint as member_number,
    'adult'::text as member_type
  from generate_series(1, booking.adults) as guest_number
  union all
  select
    (booking.adults + guest_number)::smallint as member_number,
    'child'::text as member_type
  from generate_series(1, booking.children) as guest_number
) as members
on conflict (booking_id, member_number) do nothing;

create table if not exists public.booking_payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.customer_bookings(id) on delete restrict,
  payment_type text not null check (
    payment_type in ('advance', 'balance', 'refund', 'adjustment')
  ),
  status text not null default 'pending' check (
    status in ('pending', 'processing', 'succeeded', 'failed', 'cancelled', 'refunded')
  ),
  amount_paise bigint not null check (amount_paise > 0),
  received_paise bigint not null default 0 check (
    received_paise >= 0 and received_paise <= amount_paise
  ),
  currency text not null default 'INR' check (currency = 'INR'),
  provider text,
  provider_order_id text,
  provider_payment_id text,
  provider_event_id text unique,
  verified_at timestamptz,
  verified_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists booking_payments_booking_id_idx
  on public.booking_payments (booking_id, created_at desc);

create unique index if not exists booking_payments_provider_payment_uidx
  on public.booking_payments (provider, provider_payment_id)
  where provider is not null and provider_payment_id is not null;

insert into public.booking_payments (
  booking_id,
  payment_type,
  status,
  amount_paise,
  received_paise,
  provider,
  provider_order_id,
  provider_payment_id,
  verified_at,
  verified_by
)
select
  id,
  payment_type,
  'succeeded',
  amount_paise,
  amount_paise,
  'manual',
  booking_reference,
  'legacy-' || id::text || '-' || payment_type,
  verified_at,
  verified_by
from (
  select
    id,
    booking_reference,
    'advance'::text as payment_type,
    advance_received_paise as amount_paise,
    advance_payment_verified_at as verified_at,
    advance_payment_verified_by as verified_by
  from public.customer_bookings
  where advance_received_paise > 0
    and advance_payment_verified_at is not null
  union all
  select
    id,
    booking_reference,
    'balance'::text as payment_type,
    balance_received_paise as amount_paise,
    balance_payment_verified_at as verified_at,
    balance_payment_verified_by as verified_by
  from public.customer_bookings
  where balance_received_paise > 0
    and balance_payment_verified_at is not null
) as verified_payments
on conflict do nothing;

alter table public.customers enable row level security;
alter table public.travel_packages enable row level security;
alter table public.package_tiers enable row level security;
alter table public.booking_members enable row level security;
alter table public.booking_payments enable row level security;

revoke all on public.customers, public.travel_packages, public.package_tiers,
  public.customer_bookings, public.booking_members, public.booking_payments
  from public, anon, authenticated;

grant all on public.customers, public.travel_packages, public.package_tiers,
  public.customer_bookings, public.booking_members, public.booking_payments
  to service_role;

create or replace function public.sync_customer_booking_payment_status()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
declare
  total_received bigint;
begin
  total_received := new.advance_received_paise + new.balance_received_paise;

  if total_received = 0 then
    new.payment_status := 'unpaid';
  elsif total_received >= new.total_amount_paise then
    new.payment_status := 'paid';
  else
    new.payment_status := 'partially_paid';
  end if;

  return new;
end;
$$;

drop trigger if exists customer_bookings_sync_payment_status
  on public.customer_bookings;

create trigger customer_bookings_sync_payment_status
before insert or update of advance_received_paise, balance_received_paise,
  total_amount_paise on public.customer_bookings
for each row execute function public.sync_customer_booking_payment_status();

update public.customer_bookings
set payment_status = case
  when advance_received_paise + balance_received_paise = 0 then 'unpaid'
  when advance_received_paise + balance_received_paise >= total_amount_paise then 'paid'
  else 'partially_paid'
end;

create or replace function public.create_customer_booking(
  p_idempotency_key uuid,
  p_request_fingerprint text,
  p_customer_name text,
  p_mobile_number text,
  p_email text,
  p_package_id text,
  p_expected_unit_price_paise bigint,
  p_package_tier_id uuid,
  p_travel_date date,
  p_adults smallint,
  p_children smallint,
  p_hotel_location text,
  p_special_requests text
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  existing_booking public.customer_bookings%rowtype;
  selected_package public.travel_packages%rowtype;
  selected_tier public.package_tiers%rowtype;
  customer_key uuid;
  created_booking_id uuid;
  created_reference text;
  amount_total bigint;
  amount_advance bigint;
  amount_balance bigint;
begin
  if p_idempotency_key is null
    or p_request_fingerprint is null
    or p_request_fingerprint !~ '^[0-9a-f]{64}$'
  then
    raise exception 'INVALID_IDEMPOTENCY_KEY' using errcode = '22023';
  end if;

  select *
  into existing_booking
  from public.customer_bookings
  where idempotency_key = p_idempotency_key;

  if found then
    if existing_booking.request_fingerprint is distinct from p_request_fingerprint then
      raise exception 'IDEMPOTENCY_KEY_REUSED' using errcode = '22023';
    end if;

    return jsonb_build_object(
      'id', existing_booking.id,
      'bookingReference', existing_booking.booking_reference,
      'createdAt', existing_booking.created_at,
      'packageName', existing_booking.package_name,
      'travelDate', existing_booking.travel_date,
      'adults', existing_booking.adults,
      'children', existing_booking.children,
      'totalAmountPaise', existing_booking.total_amount_paise,
      'advanceAmountPaise', existing_booking.advance_amount_paise,
      'balanceAmountPaise', existing_booking.balance_amount_paise,
      'status', existing_booking.status,
      'paymentStatus', existing_booking.payment_status,
      'idempotentReplay', true
    );
  end if;

  if p_customer_name is null
    or char_length(btrim(p_customer_name)) not between 2 and 100
    or p_mobile_number is null
    or p_mobile_number !~ '^\+?[1-9][0-9]{7,14}$'
    or (p_email is not null and (
      char_length(p_email) > 254
      or p_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    ))
    or p_travel_date is null
    or p_travel_date < (now() at time zone 'Asia/Kolkata')::date
    or p_adults is null
    or p_adults not between 1 and 30
    or p_children is null
    or p_children not between 0 and 30
    or p_adults + p_children > 30
    or p_hotel_location is null
    or char_length(btrim(p_hotel_location)) not between 2 and 150
    or (p_special_requests is not null and char_length(p_special_requests) > 1000)
  then
    raise exception 'INVALID_BOOKING_DETAILS' using errcode = '22023';
  end if;

  select *
  into selected_package
  from public.travel_packages
  where id = p_package_id and active;

  if not found then
    raise exception 'PACKAGE_NOT_AVAILABLE' using errcode = '22023';
  end if;

  if p_expected_unit_price_paise is null
    or p_expected_unit_price_paise <> selected_package.unit_price_paise
  then
    raise exception 'PACKAGE_PRICE_MISMATCH' using errcode = '22023';
  end if;

  if p_package_tier_id is not null then
    select *
    into selected_tier
    from public.package_tiers
    where id = p_package_tier_id
      and package_id = selected_package.id
      and bookable;

    if not found then
      raise exception 'PACKAGE_TIER_NOT_AVAILABLE' using errcode = '22023';
    end if;
  end if;

  insert into public.customers (customer_name, mobile_number, email)
  values (btrim(p_customer_name), p_mobile_number, p_email)
  on conflict (mobile_number) do update
  set customer_name = excluded.customer_name,
      email = coalesce(excluded.email, public.customers.email),
      updated_at = now()
  returning id into customer_key;

  amount_total := selected_package.unit_price_paise * (p_adults + p_children);
  amount_advance := (amount_total * 20 + 50) / 100;
  amount_balance := amount_total - amount_advance;
  created_reference := 'GX-' || upper(gen_random_uuid()::text);

  insert into public.customer_bookings (
    booking_reference,
    customer_id,
    customer_name,
    mobile_number,
    email,
    package_id,
    package_slug,
    package_name,
    package_tier_id,
    travel_date,
    adults,
    children,
    hotel_location,
    special_requests,
    unit_price_paise,
    total_amount_paise,
    advance_amount_paise,
    balance_amount_paise,
    status,
    payment_status,
    idempotency_key,
    request_fingerprint
  )
  values (
    created_reference,
    customer_key,
    btrim(p_customer_name),
    p_mobile_number,
    p_email,
    selected_package.id,
    selected_package.slug,
    selected_package.name,
    p_package_tier_id,
    p_travel_date,
    p_adults,
    p_children,
    btrim(p_hotel_location),
    nullif(btrim(coalesce(p_special_requests, '')), ''),
    selected_package.unit_price_paise,
    amount_total,
    amount_advance,
    amount_balance,
    'pending',
    'unpaid',
    p_idempotency_key,
    p_request_fingerprint
  )
  on conflict (idempotency_key) do nothing
  returning id into created_booking_id;

  if created_booking_id is null then
    select *
    into existing_booking
    from public.customer_bookings
    where idempotency_key = p_idempotency_key;

    if not found
      or existing_booking.request_fingerprint is distinct from p_request_fingerprint
    then
      raise exception 'IDEMPOTENCY_KEY_REUSED' using errcode = '22023';
    end if;

    return jsonb_build_object(
      'id', existing_booking.id,
      'bookingReference', existing_booking.booking_reference,
      'createdAt', existing_booking.created_at,
      'packageName', existing_booking.package_name,
      'travelDate', existing_booking.travel_date,
      'adults', existing_booking.adults,
      'children', existing_booking.children,
      'totalAmountPaise', existing_booking.total_amount_paise,
      'advanceAmountPaise', existing_booking.advance_amount_paise,
      'balanceAmountPaise', existing_booking.balance_amount_paise,
      'status', existing_booking.status,
      'paymentStatus', existing_booking.payment_status,
      'idempotentReplay', true
    );
  end if;

  insert into public.booking_members (booking_id, member_number, member_type)
  select
    created_booking_id,
    guests.member_number,
    guests.member_type
  from (
    select guest_number::smallint as member_number, 'adult'::text as member_type
    from generate_series(1, p_adults) as guest_number
    union all
    select
      (p_adults + guest_number)::smallint as member_number,
      'child'::text as member_type
    from generate_series(1, p_children) as guest_number
  ) as guests;

  return jsonb_build_object(
    'id', created_booking_id,
    'bookingReference', created_reference,
    'createdAt', now(),
    'packageName', selected_package.name,
    'travelDate', p_travel_date,
    'adults', p_adults,
    'children', p_children,
    'totalAmountPaise', amount_total,
    'advanceAmountPaise', amount_advance,
    'balanceAmountPaise', amount_balance,
    'status', 'pending',
    'paymentStatus', 'unpaid',
    'idempotentReplay', false
  );
end;
$$;

revoke all on function public.create_customer_booking(
  uuid, text, text, text, text, text, bigint, uuid, date, smallint, smallint, text, text
) from public, anon, authenticated;

grant execute on function public.create_customer_booking(
  uuid, text, text, text, text, text, bigint, uuid, date, smallint, smallint, text, text
) to service_role;
