export default function SiteLoading() {
  return (
    <div className="min-h-screen bg-white" role="status" aria-label="Loading page">
      <div className="mx-auto max-w-[1440px] animate-pulse px-5 py-8 sm:px-8 lg:px-12">
        <div className="h-72 rounded-2xl bg-slate-100 sm:h-96" />
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="overflow-hidden rounded-xl border border-slate-100">
              <div className="w-full bg-slate-100" style={{ aspectRatio: '16 / 9' }} />
              <div className="space-y-2 p-4">
                <div className="h-3 w-20 rounded-full bg-slate-100" />
                <div className="h-4 w-4/5 rounded bg-slate-100" />
                <div className="h-3 w-full rounded bg-slate-100" />
                <div className="h-3 w-2/3 rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
