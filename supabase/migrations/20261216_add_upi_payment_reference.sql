alter table public.customer_bookings
  add column if not exists upi_transaction_reference text;

alter table public.customer_bookings
  drop constraint if exists customer_bookings_payment_status_check;

alter table public.customer_bookings
  add constraint customer_bookings_payment_status_check
  check (
    payment_status in (
      'unpaid',
      'payment_pending',
      'partially_paid',
      'paid'
    )
  );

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
    if coalesce(btrim(new.upi_transaction_reference), '') <> '' then
      new.payment_status := 'payment_pending';
    else
      new.payment_status := 'unpaid';
    end if;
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
before insert or update of
  advance_received_paise,
  balance_received_paise,
  total_amount_paise,
  upi_transaction_reference
on public.customer_bookings
for each row execute function public.sync_customer_booking_payment_status();
