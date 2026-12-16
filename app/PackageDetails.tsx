"use client";

import { useId, useState } from "react";

export default function PackageDetails({
  inclusions,
  highlightedInclusion,
  heading,
}: {
  inclusions: string[];
  highlightedInclusion?: string | string[];
  heading?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();

  return (
    <div className="mt-4 border-t border-slate-100 pt-4">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((open) => !open)}
        className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-cyan-100 bg-gradient-to-r from-white to-cyan-50 px-4 py-3 text-left text-sm font-bold text-blue-900 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-cyan-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-600 motion-reduce:transition-none"
      >
        <span>View Details</span>
        <span
          aria-hidden="true"
          className={`text-lg leading-none text-cyan-700 transition-transform duration-300 motion-reduce:transition-none ${
            isOpen ? "rotate-180" : ""
          }`}
        >
          ↓
        </span>
      </button>

      <div
        id={panelId}
        aria-hidden={!isOpen}
        className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="mt-4 rounded-xl bg-slate-50 p-4">
            <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.14em] text-blue-900">
              {heading ?? "What's included"}
            </p>
            <ul className="space-y-2.5 text-sm leading-5 text-slate-600">
              {inclusions.map((inclusion) => {
                const isHighlighted = Array.isArray(highlightedInclusion)
                  ? highlightedInclusion.includes(inclusion)
                  : inclusion === highlightedInclusion;

                return (
                  <li
                    key={inclusion}
                    className={`flex items-start gap-2.5 ${
                      isHighlighted
                        ? "rounded-lg border border-cyan-200 bg-cyan-50 px-3 py-2.5 font-bold text-blue-950 shadow-sm"
                        : ""
                    }`}
                  >
                    <span
                      className="mt-0.5 text-cyan-600"
                      aria-hidden="true"
                    >
                      ✓
                    </span>
                    <span>{inclusion}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
