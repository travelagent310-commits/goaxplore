insert into public.travel_packages (
  id,
  slug,
  name,
  category,
  description,
  unit_price_paise,
  active
)
values (
  'goaHoliday',
  'goa-holiday-3-nights-4-days',
  '3 Nights / 4 Days Goa Holiday Package',
  'GOA HOLIDAY',
  'Settle into a four-day Goa escape with a Baga–Calangute hotel stay, a dinner cruise party, North and South Goa sightseeing, and private station or airport transfers.',
  650000,
  true
)
on conflict (id) do update
set slug = excluded.slug,
    name = excluded.name,
    category = excluded.category,
    description = excluded.description,
    unit_price_paise = excluded.unit_price_paise,
    active = excluded.active,
    updated_at = now();

alter table public.customer_bookings
  drop constraint if exists customer_bookings_package_id_check,
  drop constraint if exists customer_bookings_package_slug_check;

alter table public.customer_bookings
  add constraint customer_bookings_package_id_check
    check (package_id in ('scuba', 'dinnerCruise', 'dudhsagar', 'southGoa', 'goaHoliday')),
  add constraint customer_bookings_package_slug_check
    check (package_slug in (
      'scuba-diving',
      'dinner-cruise',
      'dudhsagar',
      'south-goa',
      'goa-holiday-3-nights-4-days'
    ));

do $$
declare
  existing_check record;
begin
  for existing_check in
    select conname
    from pg_constraint
    where conrelid = 'public.customer_bookings'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) like '%adults%children%'
  loop
    execute format(
      'alter table public.customer_bookings drop constraint %I',
      existing_check.conname
    );
  end loop;
end;
$$;

alter table public.customer_bookings
  add constraint customer_bookings_guest_count_by_package_check
  check (
    case
      when package_id = 'goaHoliday' then adults + children between 2 and 30
      else adults + children between 1 and 30
    end
  );
