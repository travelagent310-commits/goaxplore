create table if not exists public.customer_reviews (
  id uuid primary key default gen_random_uuid(),
  package_slug text not null check (
    package_slug in ('scuba-diving', 'dinner-cruise', 'dudhsagar', 'south-goa')
  ),
  customer_name text not null check (
    char_length(btrim(customer_name)) between 2 and 80
  ),
  rating smallint not null check (rating between 1 and 5),
  review_text text not null check (
    char_length(btrim(review_text)) between 10 and 2000
  ),
  customer_photo_url text check (
    customer_photo_url is null or (
      char_length(customer_photo_url) <= 2048
      and customer_photo_url ~ '^https://'
    )
  ),
  status text not null default 'pending' check (
    status in ('pending', 'approved', 'rejected')
  ),
  verified_booking boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists customer_reviews_public_package_date_idx
  on public.customer_reviews (package_slug, created_at desc)
  where status = 'approved';

alter table public.customer_reviews enable row level security;

revoke all on public.customer_reviews from public, anon, authenticated;
grant select on public.customer_reviews to anon, authenticated;

drop policy if exists "Anyone can read approved customer reviews"
  on public.customer_reviews;

create policy "Anyone can read approved customer reviews"
  on public.customer_reviews
  for select
  to anon, authenticated
  using (status = 'approved');
