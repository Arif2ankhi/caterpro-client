const statSkeletons = [0, 1, 2, 3, 4];

export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-cream text-ink">
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-6 sm:py-8 lg:px-8"
      >
        <span className="sr-only">Loading dashboard</span>

        {/* Header bar */}
        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="w-full min-w-0">
            <div className="h-2.5 w-28 animate-pulse rounded-full bg-saffron/25" />
            <div className="mt-3 h-9 w-full max-w-md animate-pulse rounded-2xl bg-cream-deep sm:h-10" />
            <div className="mt-3 h-3.5 w-full max-w-xl animate-pulse rounded-full bg-cream-deep/80" />
          </div>
          <div className="h-11 w-36 shrink-0 animate-pulse rounded-full bg-cream-deep" />
        </div>

        <div className="space-y-7">
          {/* Stat cards */}
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
            {statSkeletons.map((index) => (
              <div
                key={index}
                className="animate-pulse rounded-2xl border border-line bg-surface p-5 shadow-card"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="h-2.5 w-24 rounded-full bg-cream-deep" />
                  <div className="size-9 shrink-0 rounded-xl bg-saffron-soft" />
                </div>
                <div className="mt-4 h-7 w-20 rounded-lg bg-cream-deep" />
                <div className="mt-3 h-3 w-full rounded-full bg-cream-deep/70" />
              </div>
            ))}
          </div>

          {/* Two-column content panels */}
          <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
            <div className="animate-pulse rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="h-6 w-40 rounded-lg bg-cream-deep" />
                  <div className="mt-2 h-3 w-64 max-w-full rounded-full bg-cream-deep/70" />
                </div>
                <div className="h-8 w-24 rounded-full bg-cream-deep/80" />
              </div>

              <div className="mt-6 space-y-3.5">
                {[0, 1, 2, 3, 4].map((row) => (
                  <div
                    key={row}
                    className="flex items-center gap-3 rounded-2xl border border-line/70 bg-cream/50 p-3.5"
                  >
                    <div className="size-11 shrink-0 rounded-xl bg-cream-deep" />
                    <div className="min-w-0 flex-1">
                      <div className="h-3.5 w-1/2 rounded-full bg-cream-deep" />
                      <div className="mt-2 h-2.5 w-1/3 rounded-full bg-cream-deep/70" />
                    </div>
                    <div className="hidden h-6 w-20 shrink-0 rounded-full bg-cream-deep/80 sm:block" />
                    <div className="hidden h-6 w-16 shrink-0 rounded-full bg-cream-deep/70 md:block" />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <div className="relative overflow-hidden rounded-2xl bg-night p-6 shadow-warm">
                <div className="animate-pulse">
                  <div className="h-6 w-36 rounded-full bg-white/10" />
                  <div className="mt-5 h-8 w-2/3 rounded-lg bg-white/15" />
                  <div className="mt-3 h-3 w-full rounded-full bg-white/10" />
                  <div className="mt-6 space-y-3 border-t border-white/10 pt-4">
                    <div className="h-3 w-full rounded-full bg-white/10" />
                    <div className="h-3 w-5/6 rounded-full bg-white/10" />
                    <div className="h-3 w-2/3 rounded-full bg-white/10" />
                  </div>
                </div>
              </div>

              <div className="animate-pulse rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6">
                <div className="h-6 w-32 rounded-lg bg-cream-deep" />
                <div className="mt-4 space-y-2.5">
                  {[0, 1, 2].map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-3 rounded-2xl border border-line/70 bg-cream/50 px-4 py-3.5"
                    >
                      <div className="size-9 shrink-0 rounded-xl bg-saffron-soft" />
                      <div className="h-3.5 flex-1 rounded-full bg-cream-deep" />
                      <div className="size-4 shrink-0 rounded-full bg-cream-deep/70" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
