create table if not exists public.booking_whatsapp_notifications (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique
    references public.customer_bookings(id) on delete cascade,
  booking_reference text not null,
  status text not null default 'pending' check (
    status in (
      'pending',
      'sending',
      'accepted',
      'delivered',
      'send_failed',
      'delivery_failed'
    )
  ),
  attempt_count smallint not null default 0 check (attempt_count between 0 and 1),
  provider_message_id text unique,
  provider_error_code text,
  provider_error_summary text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  attempted_at timestamptz,
  accepted_at timestamptz,
  delivered_at timestamptz
);

create index if not exists booking_whatsapp_notifications_status_created_idx
  on public.booking_whatsapp_notifications (status, created_at);

alter table public.booking_whatsapp_notifications enable row level security;

revoke all on public.booking_whatsapp_notifications
  from public, anon, authenticated;

grant all on public.booking_whatsapp_notifications to service_role;

create or replace function public.enqueue_booking_whatsapp_notification()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  insert into public.booking_whatsapp_notifications (
    booking_id,
    booking_reference
  )
  values (
    new.id,
    new.booking_reference
  )
  on conflict (booking_id) do nothing;

  return new;
end;
$$;

revoke all on function public.enqueue_booking_whatsapp_notification()
  from public, anon, authenticated;

drop trigger if exists customer_bookings_enqueue_whatsapp_notification
  on public.customer_bookings;

create trigger customer_bookings_enqueue_whatsapp_notification
after insert on public.customer_bookings
for each row execute function public.enqueue_booking_whatsapp_notification();
