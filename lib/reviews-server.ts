import "server-only";

import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { getSupabasePublicConfig } from "../utils/supabase/config";

export function getPublicSupabaseConfig() {
  return getSupabasePublicConfig();
}

export function createPublicReviewsClient() {
  const config = getPublicSupabaseConfig();
  if (!config) return null;

  return createClient(config.url, config.key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

export function createServiceSupabaseClient() {
  const config = getPublicSupabaseConfig();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!config || !serviceRoleKey) return null;

  return createClient(config.url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

export function createServiceReviewsClient() {
  return createServiceSupabaseClient();
}

type AdminAuthorization =
  | { authorized: true; client: SupabaseClient; user: User }
  | { authorized: false; response: NextResponse };

export async function authorizeAdmin(
  request: NextRequest,
): Promise<AdminAuthorization> {
  const config = getPublicSupabaseConfig();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const allowedEmails = (process.env.REVIEWS_ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

  if (!config || !serviceRoleKey || allowedEmails.length === 0) {
    return {
      authorized: false,
      response: NextResponse.json(
        {
          error:
            "Admin access is not configured. Set the Supabase keys and REVIEWS_ADMIN_EMAILS on the server.",
        },
        { status: 503 },
      ),
    };
  }

  const authorization = request.headers.get("authorization");
  const accessToken = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];

  if (!accessToken) {
    return {
      authorized: false,
      response: NextResponse.json(
        { error: "Sign in with an authorized GoaXplore admin account." },
        { status: 401 },
      ),
    };
  }

  const authClient = createClient(config.url, config.key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
  const {
    data: { user },
    error,
  } = await authClient.auth.getUser(accessToken);

  if (error || !user) {
    return {
      authorized: false,
      response: NextResponse.json(
        { error: "Your admin session is invalid or expired. Sign in again." },
        { status: 401 },
      ),
    };
  }

  const email = user.email?.toLowerCase();
  if (
    !email ||
    !user.email_confirmed_at ||
    !allowedEmails.includes(email)
  ) {
    return {
      authorized: false,
      response: NextResponse.json(
        { error: "This account is not authorized to access this admin area." },
        { status: 403 },
      ),
    };
  }

  return {
    authorized: true,
    user,
    client: createClient(config.url, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    }),
  };
}

export async function authorizeReviewAdmin(request: NextRequest) {
  return authorizeAdmin(request);
}
