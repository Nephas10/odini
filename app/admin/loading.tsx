// Shown straight away when an admin page is opening, while its numbers load.
export default function AdminLoading() {
  return (
    <main className="min-h-screen bg-[#F8F7F7]" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading…</span>
      <div className="mx-auto max-w-7xl animate-pulse px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-8 w-56 rounded bg-black/10" />
        <div className="mt-3 h-4 w-72 max-w-full rounded bg-black/5" />
        {Array.from({ length: 3 }).map((_, section) => (
          <div key={section} className="mt-10">
            <div className="h-4 w-32 rounded bg-black/10" />
            <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-28 rounded-2xl border border-black/5 bg-white" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </main>
  )
}
