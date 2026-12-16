import BookingForm from "./BookingForm";
import { Suspense } from "react";
import { randomUUID } from "node:crypto";
import { packages } from "../packages-data";

const validPackageIds = packages.map((item) => item.id);

async function BookingPageContent({
  searchParams,
}: {
  searchParams: Promise<{ package?: string | string[] }>;
}) {
  const params = await searchParams;
  const requestedPackage = Array.isArray(params.package)
    ? params.package[0]
    : params.package;
  const initialPackageId =
    requestedPackage && validPackageIds.includes(requestedPackage)
      ? requestedPackage
      : undefined;

  return (
    <BookingForm
      initialPackageId={initialPackageId}
      initialIdempotencyKey={randomUUID()}
    />
  );
}

export default function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{ package?: string | string[] }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-screen place-items-center bg-cyan-50 text-blue-950">
          <p className="font-semibold">Preparing your booking form…</p>
        </main>
      }
    >
      <BookingPageContent searchParams={searchParams} />
    </Suspense>
  );
}
