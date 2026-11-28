export function LoadingSkeleton() {
  return (
    <div role="status" className="mx-auto max-w-5xl space-y-4 p-8">
      <span className="sr-only">Loading workspace</span>
      {[1, 2, 3].map((row) => (
        <div key={row} className="h-20 animate-pulse rounded-lg bg-line" />
      ))}
    </div>
  );
}
