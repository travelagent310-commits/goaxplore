This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the R4R544437720.g `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Customer reviews

Reviews require a Supabase project; no reviews are stored in browser or temporary local storage.

1. In the Supabase SQL Editor, run [`supabase/migrations/20261127_create_customer_reviews.sql`](./supabase/migrations/20261127_create_customer_reviews.sql).
2. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `REVIEWS_ADMIN_EMAILS`. Use your project URL, publishable key, server-only service-role key, and comma-separated admin email addresses.
3. Create and confirm an email/password user for each admin in Supabase Auth. Only addresses in `REVIEWS_ADMIN_EMAILS` can moderate reviews at `/admin/reviews`.
4. Add the same variables to your hosting provider's environment settings before deployment. Never expose or commit `SUPABASE_SERVICE_ROLE_KEY`.

Customer submissions are stored as pending and unverified. Only approved reviews are returned publicly. An admin must separately confirm they checked a booking before applying the verified-booking label. If Supabase is not configured, review loading and submission explain that the service is unavailable.

## Booking management

Booking requests use the same Supabase project and server-side credentials as customer reviews. They are stored in `customer_bookings`; there is no localStorage or in-memory persistence.

### Supabase setup

1. Create a Supabase project in your own account. The application does not include project credentials.
2. In the Supabase SQL Editor, run [`supabase/migrations/20261127_create_customer_bookings.sql`](./supabase/migrations/20261127_create_customer_bookings.sql), then [`supabase/migrations/20261129_create_booking_relational_schema.sql`](./supabase/migrations/20261129_create_booking_relational_schema.sql). Run [`supabase/migrations/20261127_create_customer_reviews.sql`](./supabase/migrations/20261127_create_customer_reviews.sql) as well if reviews are enabled.
3. Copy `.env.example` to `.env.local`. Set the project URL and publishable key from Supabase Project Settings → API, the service-role/secret key in the server-only variable, and your confirmed admin email address(es) as a comma-separated `REVIEWS_ADMIN_EMAILS` value. The legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY` remains a supported fallback. Admin sign-in uses cookie-backed sessions, refreshed by the Next.js 16 `proxy.ts`; after this change, sign in again if you previously used the old browser-storage session.
4. Create and confirm an email/password user for each admin in Supabase Auth. The server-side allowlist protects `/admin/reviews` and `/admin/bookings`.
5. Add those same variables to your hosting provider. Keep `SUPABASE_SERVICE_ROLE_KEY` server-only; never share it in chat, commit it, or use a `NEXT_PUBLIC_` prefix. Restart the local app or redeploy after setting environment variables.

The new migration creates and secures `customers`, `travel_packages`, `package_tiers`, `booking_members`, and `booking_payments`, and extends the existing bookings table without removing its columns. It links existing booking customers, guest counts, and verified payment summaries where possible. Reviews continue to use the existing `customer_reviews` table. Direct client access to customer and booking data remains denied by row-level security; the server-only service role is used for backend operations.

The relational migration seeds the four original packages. After applying it, apply [`supabase/migrations/20261203_create_booking_whatsapp_outbox.sql`](./supabase/migrations/20261203_create_booking_whatsapp_outbox.sql) if using admin WhatsApp alerts, then apply [`supabase/migrations/20261210_add_goa_holiday_package.sql`](./supabase/migrations/20261210_add_goa_holiday_package.sql) to add the Goa Holiday package and its two-person minimum to the database. The site price catalog and seeded database price must match; this package is ₹6,500 per person. Basic, Premium, and Luxury tier rows are editable placeholders with no price and are not bookable until configured.

Booking submissions are validated server-side and stored with a unique reference, customer relationship, guest rows, server-calculated total, 20% advance estimate, 80% balance estimate, and `pending` / `unpaid` statuses. Creation is transactional. The form sends an idempotency key so a retry of the same submission returns the existing booking rather than creating a duplicate. The browser never supplies trusted price or amount values. New bookings do not create payment transactions or claim payment; the `booking_payments` table is ready for verified manual/gateway events, but no payment gateway is configured.

After a request is saved, the customer can open a prefilled WhatsApp message to +91 9140405462. The customer must send that message themselves. The separate automatic admin alert requires the WhatsApp setup below.

### Automatic admin WhatsApp booking alerts

The booking API only attempts an admin alert after Supabase returns a saved booking and reference. The outbox row is inserted by a database trigger in the same transaction. An atomic pending-to-sending update prevents booking retries from sending the same alert twice. Meta/API errors leave the booking saved, are recorded in the outbox and logged server-side. The API response accepting a message is not proof of delivery or booking/payment confirmation; signed status webhooks update the outbox to delivered or delivery_failed.

#### Meta setup

1. In Meta for Developers, create or select a business app, add the WhatsApp product, connect the correct WhatsApp Business Account, and register/verify its Cloud API sender number. The sender's **Phone Number ID** is different from the visible phone number.
2. Create a system-user access token for this app with the `whatsapp_business_messaging` permission. If you manage templates through the API, also grant `whatsapp_business_management`. Keep the token server-side.
3. In WhatsApp Manager, create and get approval for a **Utility** message template named `goaxplore_booking_alert`, language `en_US`, with this exact positional body and example values for all 12 variables:

   ```text
   New Booking Alert
   Booking Reference: {{1}}
   Customer Name: {{2}}
   Customer Mobile Number: {{3}}
   Package Name: {{4}}
   Travel Date: {{5}}
   Adults: {{6}}
   Children: {{7}}
   Hotel / Pickup Location: {{8}}
   Total Booking Amount: {{9}}
   20% Advance Amount: {{10}}
   80% Remaining Balance: {{11}}
   Booking Status: {{12}}
   ```

4. Ensure the admin recipient `+91 9140405462` is an enabled WhatsApp recipient for the business and has opted in where required. During Meta's test-number phase, add/verify it as an allowed recipient.
5. Add these values to `.env.local` and your deployment environment. Choose a currently supported Graph API version from Meta's app/docs:

   ```dotenv
   WHATSAPP_ACCESS_TOKEN=your_server_side_system_user_access_token
   WHATSAPP_PHONE_NUMBER_ID=your_cloud_api_phone_number_id
   WHATSAPP_ADMIN_PHONE_NUMBER=919140405462
   WHATSAPP_MESSAGE_TEMPLATE_NAME=goaxplore_booking_alert
   WHATSAPP_TEMPLATE_LANGUAGE=en_US
   WHATSAPP_GRAPH_API_VERSION=vXX.X
   WHATSAPP_APP_SECRET=your_meta_app_secret
   WHATSAPP_WEBHOOK_VERIFY_TOKEN=your_own_random_webhook_verification_token
   ```

   `WHATSAPP_APP_SECRET` and `WHATSAPP_WEBHOOK_VERIFY_TOKEN` are for delivery-status webhook verification. Do not expose or commit any access token or app secret.
6. In the Meta app's WhatsApp webhook settings, configure the callback URL as `https://your-domain.example/api/webhooks/whatsapp`, enter the same verification token, and subscribe the WhatsApp Business Account to the `messages` field. The POST handler verifies `X-Hub-Signature-256` with the App Secret.
7. Apply [`supabase/migrations/20261203_create_booking_whatsapp_outbox.sql`](./supabase/migrations/20261203_create_booking_whatsapp_outbox.sql) **after** the booking and relational migrations above.
8. Apply [`supabase/migrations/20261210_add_goa_holiday_package.sql`](./supabase/migrations/20261210_add_goa_holiday_package.sql) after the relational schema migration (and after the outbox migration if using WhatsApp alerts). Restart/redeploy after applying it. Until this migration is applied to the configured Supabase project, holiday booking requests cannot be saved.
8. Test with an actual booking and confirm Meta accepts the template message and later sends a `delivered` status webhook. Until credentials are configured, the migration is applied, and a real delivery is observed, notifications are not configured/verified. No WhatsApp test message has been sent by this project.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
