export default function PublicLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-32 pb-20 space-y-8">
      <div className="h-5 w-40 animate-pulse rounded bg-surface" />
      <div className="h-14 w-2/3 animate-pulse rounded-xl bg-surface" />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 pt-6">
        <div className="h-64 animate-pulse rounded-2xl border border-ink/10 bg-surface" />
        <div className="h-64 animate-pulse rounded-2xl border border-ink/10 bg-surface" />
      </div>
    </div>
  );
}
