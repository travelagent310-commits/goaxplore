"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { waterAdventureActivities } from "./water-adventure-activities";

export default function WaterAdventureGallery() {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const cardButtons = useRef<Array<HTMLButtonElement | null>>([]);
  const selectedActivity =
    selectedIndex === null
      ? null
      : waterAdventureActivities[selectedIndex];

  useEffect(() => {
    if (selectedIndex === null) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setSelectedIndex(null);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedIndex]);

  function closeViewer() {
    const button = selectedIndex === null ? null : cardButtons.current[selectedIndex];
    setSelectedIndex(null);
    window.requestAnimationFrame(() => button?.focus());
  }

  return (
    <section
      aria-labelledby="water-adventure-gallery-heading"
      className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-950 via-blue-900 to-cyan-950 p-5 text-white shadow-[0_24px_70px_-35px_rgba(8,47,73,0.65)] sm:p-8 lg:p-10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full bg-cyan-400/15 blur-3xl"
      />
      <div className="relative">
        <div className="mb-7 max-w-3xl">
          <p className="text-xs font-extrabold tracking-[0.18em] text-cyan-200">
            GOA, FROM EVERY ANGLE
          </p>
          <h2
            id="water-adventure-gallery-heading"
            className="mt-2 text-3xl font-black tracking-tight sm:text-4xl"
          >
            Experience the Thrill of Goa
          </h2>
          <p className="mt-3 text-sm leading-6 text-blue-100 sm:text-base">
            Get a closer look at the water adventures that make a day on the
            coast unforgettable.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {waterAdventureActivities.map((activity, index) => (
            <article
              key={activity.title}
              className="group overflow-hidden rounded-3xl border border-white/10 bg-white text-slate-900 shadow-[0_20px_50px_-28px_rgba(0,0,0,0.75)] transition duration-300 hover:-translate-y-1 hover:shadow-2xl motion-reduce:transition-none"
            >
              <button
                ref={(element) => {
                  cardButtons.current[index] = element;
                }}
                type="button"
                aria-haspopup="dialog"
                aria-label={`View larger photo: ${activity.title}`}
                onClick={() => setSelectedIndex(index)}
                className="relative block aspect-[3/2] w-full cursor-zoom-in overflow-hidden bg-cyan-50 text-left focus-visible:outline-4 focus-visible:outline-offset-[-4px] focus-visible:outline-cyan-300"
              >
                <Image
                  src={activity.image}
                  alt={activity.alt}
                  fill
                  sizes="(min-width: 1280px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition duration-700 group-hover:scale-105 motion-reduce:transition-none"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-blue-950/75 via-transparent to-transparent opacity-90 transition group-hover:opacity-100" />
                <span className="absolute bottom-4 left-4 text-xl font-black text-white drop-shadow sm:text-2xl">
                  {activity.title}
                </span>
                <span className="absolute right-4 top-4 rounded-full border border-white/40 bg-blue-950/45 px-3 py-1.5 text-[10px] font-extrabold tracking-[0.12em] text-white backdrop-blur">
                  VIEW PHOTO
                </span>
              </button>
              <div className="p-4 sm:p-5">
                <p className="min-h-12 text-sm leading-6 text-slate-600">
                  {activity.description}
                </p>
                <p className="mt-3 border-t border-slate-100 pt-3 text-[11px] leading-5 text-slate-500">
                  Photo:{" "}
                  <a
                    href={activity.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-blue-900 underline decoration-cyan-400 underline-offset-2"
                  >
                    {activity.photoTitle}
                  </a>{" "}
                  by{" "}
                  {activity.creatorUrl ? (
                    <a
                      href={activity.creatorUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-blue-900 underline decoration-cyan-400 underline-offset-2"
                    >
                      {activity.creator}
                    </a>
                  ) : (
                    <span className="font-semibold text-blue-900">
                      {activity.creator}
                    </span>
                  )}{" "}
                  ·{" "}
                  <a
                    href={activity.licenseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-blue-900 underline decoration-cyan-400 underline-offset-2"
                  >
                    {activity.license}
                  </a>
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>

      {selectedActivity && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-slate-950/90 p-3 backdrop-blur-sm sm:p-6"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeViewer();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="water-adventure-viewer-heading"
            className="relative w-full max-w-6xl overflow-hidden rounded-2xl border border-white/15 bg-slate-950 shadow-2xl sm:rounded-3xl"
          >
            <div className="flex items-center justify-between gap-4 px-4 py-3 text-white sm:px-6">
              <h3
                id="water-adventure-viewer-heading"
                className="text-lg font-black sm:text-xl"
              >
                {selectedActivity.title}
              </h3>
              <button
                type="button"
                onClick={closeViewer}
                aria-label="Close enlarged image"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/20 text-2xl leading-none text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
              >
                ×
              </button>
            </div>
            <div className="relative h-[55vh] min-h-64 max-h-[75vh] bg-black sm:h-[68vh]">
              <Image
                src={selectedActivity.image}
                alt={selectedActivity.alt}
                fill
                sizes="100vw"
                className="object-contain"
                priority
              />
            </div>
            <p className="px-4 py-3 text-xs leading-5 text-slate-300 sm:px-6">
              Photo:{" "}
              <a
                href={selectedActivity.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-white underline underline-offset-2"
              >
                {selectedActivity.photoTitle}
              </a>{" "}
              ·{" "}
              <a
                href={selectedActivity.licenseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-white underline underline-offset-2"
              >
                {selectedActivity.license}
              </a>
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
