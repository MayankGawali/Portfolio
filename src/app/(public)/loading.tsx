export default function PublicLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-32 pb-20 space-y-10 animate-pulse">
      <div className="h-4 w-1/3 rounded bg-panel" />
      <div className="h-14 w-3/5 rounded-xl bg-panel" />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 pt-6">
        <div className="h-64 animate-pulse rounded-2xl border border-ink/10 bg-surface" />
        <div className="h-64 animate-pulse rounded-2xl border border-ink/10 bg-surface" />
      </div>
    </div>
  );
}
