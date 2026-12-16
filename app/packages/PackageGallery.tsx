"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import type { PackagePhoto } from "../packages-data";

export default function PackageGallery({
  packageName,
  photos,
}: {
  packageName: string;
  photos: PackagePhoto[];
}) {
  const [selectedPhoto, setSelectedPhoto] = useState<PackagePhoto | null>(null);

  useEffect(() => {
    if (!selectedPhoto) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setSelectedPhoto(null);
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selectedPhoto]);

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {photos.map((photo, index) => (
          <button
            key={photo.src}
            type="button"
            onClick={() => setSelectedPhoto(photo)}
            aria-label={`Enlarge photo ${index + 1}: ${photo.alt}`}
            className={`group relative overflow-hidden rounded-2xl bg-slate-100 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-600 ${
              index === 0 ? "col-span-2 aspect-[16/8]" : "aspect-[4/3]"
            }`}
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes={index === 0 ? "(max-width: 640px) 100vw, 1200px" : "(max-width: 640px) 50vw, 600px"}
              loading="lazy"
              className="object-cover transition duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent opacity-70 transition group-hover:opacity-100" />
            {photo.title && (
              <span className="absolute bottom-3 left-3 max-w-[65%] text-left text-sm font-extrabold text-white drop-shadow-lg sm:bottom-4 sm:left-4 sm:text-lg">
                {photo.title}
              </span>
            )}
            <span className="absolute bottom-3 right-3 rounded-full border border-white/40 bg-slate-950/45 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
              View photo ↗
            </span>
          </button>
        ))}
      </div>

      {selectedPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${packageName} photo`}
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelectedPhoto(null);
          }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/95 p-4 backdrop-blur-sm sm:p-8"
        >
          <button
            type="button"
            onClick={() => setSelectedPhoto(null)}
            aria-label="Close enlarged photo"
            className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full border border-white/30 bg-white/10 text-2xl text-white transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            ×
          </button>
          <figure className="flex max-h-full w-full max-w-6xl flex-col items-center">
            <div className="relative h-[70vh] w-full">
              <Image
              src={selectedPhoto.src}
              alt={selectedPhoto.alt}
                fill
                sizes="100vw"
                className="rounded-xl object-contain shadow-2xl"
              />
            </div>
            <figcaption className="mt-4 text-center text-sm text-white/80">
              {selectedPhoto.title && (
                <span className="mb-1 block text-base font-bold text-white">
                  {selectedPhoto.title}
                </span>
              )}
              {selectedPhoto.alt}
            </figcaption>
          </figure>
        </div>
      )}
    </>
  );
}
