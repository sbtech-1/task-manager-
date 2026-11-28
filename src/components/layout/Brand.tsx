export function BrandMark({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="32" height="32" rx="6" className="fill-paper/10" />
      <path
        d="M8.5 13 16 9l7.5 4-7.5 4-7.5-4Zm0 4 7.5 4 7.5-4m-15 4 7.5 4 7.5-4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
export function Brand() {
  return (
    <div className="flex items-center gap-2.5 text-paper">
      <BrandMark />
      <span className="text-base font-semibold">Sellers Buddy</span>
    </div>
  );
}
