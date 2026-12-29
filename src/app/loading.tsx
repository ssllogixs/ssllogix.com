export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-28 sm:px-6 lg:px-8">
      <div className="space-y-6 animate-pulse">
        <div className="h-4 w-40 rounded-full bg-white/10" />
        <div className="h-12 w-2/3 rounded-2xl bg-white/10" />
        <div className="grid gap-6 pt-6 md:grid-cols-3">
          <div className="h-56 rounded-2xl bg-white/5" />
          <div className="h-56 rounded-2xl bg-white/5" />
          <div className="h-56 rounded-2xl bg-white/5" />
        </div>
      </div>
    </div>
  );
}
