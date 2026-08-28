export default function SiteLoading() {
  return (
    <div className="min-h-screen bg-white" role="status" aria-label="Loading page">
      <div className="mx-auto max-w-[1440px] animate-pulse px-5 py-8 sm:px-8 lg:px-12">
        <div className="h-72 rounded-2xl bg-slate-100 sm:h-96" />
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="overflow-hidden rounded-2xl border border-slate-100">
              <div className="aspect-[16/10] bg-slate-100" />
              <div className="space-y-3 p-5">
                <div className="h-3 w-24 rounded bg-slate-100" />
                <div className="h-5 w-4/5 rounded bg-slate-100" />
                <div className="h-4 w-full rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
