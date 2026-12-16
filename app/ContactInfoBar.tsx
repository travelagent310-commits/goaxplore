export default function ContactInfoBar() {
  return (
    <div className="w-full bg-blue-950 px-3 text-white sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-10 max-w-7xl flex-wrap items-center justify-end gap-x-3 gap-y-1 py-1 text-[10px] font-medium sm:gap-x-5 sm:text-xs">
        <a
          href="tel:+919140405462"
          className="inline-flex items-center gap-1.5 whitespace-nowrap transition hover:text-cyan-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            className="h-3.5 w-3.5 shrink-0"
          >
            <path
              d="M7.2 3.8 9.5 3c.7-.2 1.4.2 1.6.9l1 3.2c.2.6 0 1.2-.5 1.6l-1.4 1.1a14 14 0 0 0 4 4l1.1-1.4c.4-.5 1-.7 1.6-.5l3.2 1c.7.2 1.1.9.9 1.6l-.8 2.3c-.3.8-1 1.3-1.9 1.3A15.5 15.5 0 0 1 5.9 5.7c0-.9.5-1.6 1.3-1.9Z"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>+91 91404 05462</span>
        </a>
        <a
          href="mailto:goaexploretrip@gmail.com"
          className="inline-flex items-center gap-1.5 whitespace-nowrap transition hover:text-cyan-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            className="h-3.5 w-3.5 shrink-0"
          >
            <rect
              x="3.5"
              y="5.5"
              width="17"
              height="13"
              rx="2"
              stroke="currentColor"
              strokeWidth="1.7"
            />
            <path
              d="m5 7 7 5.5L19 7"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>goaexploretrip@gmail.com</span>
        </a>
      </div>
    </div>
  );
}
