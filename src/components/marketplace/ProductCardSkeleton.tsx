export function ProductCardSkeleton() {
  return (
    <div className="card-base animate-pulse overflow-hidden" aria-hidden="true">
      <div className="aspect-[4/5] bg-surface-alt" />
      <div className="space-y-3 p-4">
        <div className="h-4 w-3/4 rounded bg-surface-alt" />
        <div className="h-3 w-1/2 rounded bg-surface-alt" />
        <div className="h-4 w-1/3 rounded bg-surface-alt" />
        <div className="mt-4 h-3 w-2/3 rounded bg-surface-alt" />
      </div>
    </div>
  );
}
