export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm shadow-emerald-600/20 ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
      >
        <path d="M6 3v8a2 2 0 0 0 4 0V3" />
        <path d="M8 11v10" />
        <path d="M17 3c-1.7 1.6-2.5 4-2.5 6.5 0 2 .8 3.5 2.5 3.5s2.5-1.5 2.5-3.5C19.5 7 18.7 4.6 17 3Z" />
        <path d="M17 13v8" />
      </svg>
    </span>
  );
}
