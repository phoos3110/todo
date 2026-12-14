function TasksSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Đang tải trang Công việc"
      className="mx-auto grid max-w-5xl animate-pulse grid-cols-1 gap-4 md:grid-cols-12"
    >
      <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/90 md:col-span-8 dark:bg-slate-900 dark:ring-slate-800">
        <div className="h-5 w-32 rounded-full bg-slate-200 dark:bg-slate-800" />
        <div className="mt-4 h-8 w-56 rounded-xl bg-slate-200 dark:bg-slate-800" />
        <div className="mt-2 h-4 w-72 rounded-lg bg-slate-100 dark:bg-slate-800/70" />
        <div className="mt-6 flex gap-2.5">
          <div className="h-11 flex-1 rounded-2xl bg-slate-100 dark:bg-slate-800" />
          <div className="h-11 w-28 rounded-2xl bg-slate-200 dark:bg-slate-700" />
        </div>
      </div>

      <div className="rounded-3xl bg-slate-900 p-6 shadow-sm ring-1 ring-slate-800 md:col-span-4">
        <div className="flex items-center justify-between">
          <div className="h-3.5 w-28 rounded bg-slate-700" />
          <div className="h-5 w-10 rounded-full bg-slate-700" />
        </div>
        <div className="my-6 h-12 w-24 rounded-xl bg-slate-700" />
        <div className="h-2.5 w-full rounded-full bg-slate-800" />
      </div>

      <div className="flex flex-col gap-4 md:col-span-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="h-24 rounded-3xl bg-white p-4 ring-1 ring-slate-200/90 dark:bg-slate-900 dark:ring-slate-800">
            <div className="h-3 w-16 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="mt-4 h-7 w-10 rounded-lg bg-slate-200 dark:bg-slate-800" />
          </div>
          <div className="h-24 rounded-3xl bg-white p-4 ring-1 ring-slate-200/90 dark:bg-slate-900 dark:ring-slate-800">
            <div className="h-3 w-16 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="mt-4 h-7 w-10 rounded-lg bg-slate-200 dark:bg-slate-800" />
          </div>
        </div>
        <div className="h-44 rounded-3xl bg-white p-5 ring-1 ring-slate-200/90 dark:bg-slate-900 dark:ring-slate-800">
          <div className="h-3.5 w-24 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-4 space-y-2.5">
            <div className="h-9 rounded-2xl bg-slate-100 dark:bg-slate-800" />
            <div className="h-9 rounded-2xl bg-slate-100 dark:bg-slate-800" />
            <div className="h-9 rounded-2xl bg-slate-100 dark:bg-slate-800" />
          </div>
        </div>
      </div>

      <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/90 md:col-span-8 dark:bg-slate-900 dark:ring-slate-800">
        <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="h-5 w-36 rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="h-9 w-48 rounded-xl bg-slate-100 dark:bg-slate-800" />
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-4 dark:bg-slate-800/50"
            >
              <div className="flex items-center gap-3">
                <div className="h-4 w-4 rounded bg-slate-200 dark:bg-slate-700" />
                <div className="h-4 w-56 rounded bg-slate-200 dark:bg-slate-700" />
              </div>
              <div className="h-6 w-16 rounded-lg bg-slate-200 dark:bg-slate-700" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CalendarSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Đang tải trang Lịch biểu"
      className="mx-auto max-w-5xl animate-pulse space-y-4"
    >
      <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/90 dark:bg-slate-900 dark:ring-slate-800">
        <div className="h-7 w-52 rounded-xl bg-slate-200 dark:bg-slate-800" />
        <div className="mt-2 h-4 w-72 rounded-lg bg-slate-100 dark:bg-slate-800/70" />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {[1, 2, 3, 4].map((card) => (
          <div
            key={card}
            className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/90 dark:bg-slate-900 dark:ring-slate-800"
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="h-5 w-28 rounded-lg bg-slate-200 dark:bg-slate-800" />
              <div className="h-5 w-8 rounded-full bg-slate-100 dark:bg-slate-800" />
            </div>
            <div className="space-y-2.5">
              <div className="h-11 rounded-2xl bg-slate-50 dark:bg-slate-800/60" />
              <div className="h-11 rounded-2xl bg-slate-50 dark:bg-slate-800/60" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StatsSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Đang tải trang Thống kê"
      className="mx-auto grid max-w-5xl animate-pulse grid-cols-1 gap-4 md:grid-cols-12"
    >
      <div className="rounded-3xl bg-slate-900 p-6 shadow-sm ring-1 ring-slate-800 md:col-span-5">
        <div className="h-4 w-28 rounded bg-slate-700" />
        <div className="my-6 h-12 w-24 rounded-xl bg-slate-700" />
        <div className="h-2.5 w-full rounded-full bg-slate-800" />
      </div>

      <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/90 md:col-span-7 dark:bg-slate-900 dark:ring-slate-800">
        <div className="flex items-start justify-between">
          <div>
            <div className="h-6 w-48 rounded-lg bg-slate-200 dark:bg-slate-800" />
            <div className="mt-2 h-4 w-64 rounded bg-slate-100 dark:bg-slate-800/70" />
          </div>
          <div className="h-14 w-24 rounded-2xl bg-slate-100 dark:bg-slate-800" />
        </div>
        <div className="mt-6 space-y-4">
          {[1, 2, 3].map((bar) => (
            <div key={bar}>
              <div className="mb-1.5 flex justify-between">
                <div className="h-4 w-32 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-4 w-16 rounded bg-slate-100 dark:bg-slate-800" />
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800" />
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/90 md:col-span-12 dark:bg-slate-900 dark:ring-slate-800">
        <div className="h-5 w-56 rounded-lg bg-slate-200 dark:bg-slate-800" />
        <div className="mt-6 grid grid-cols-7 gap-3">
          {[1, 2, 3, 4, 5, 6, 7].map((col) => (
            <div key={col} className="flex flex-col items-center gap-2">
              <div className="h-3 w-4 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-32 w-full rounded-2xl bg-slate-100 dark:bg-slate-800" />
              <div className="h-3 w-10 rounded bg-slate-200 dark:bg-slate-800" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SettingsSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Đang tải trang Cài đặt"
      className="mx-auto max-w-3xl animate-pulse"
    >
      <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/90 dark:bg-slate-900 dark:ring-slate-800">
        <div className="h-7 w-32 rounded-xl bg-slate-200 dark:bg-slate-800" />
        <div className="mt-2 h-4 w-72 rounded-lg bg-slate-100 dark:bg-slate-800/70" />
        <div className="mt-6 divide-y divide-slate-100 dark:divide-slate-800">
          {[1, 2, 3, 4, 5].map((row) => (
            <div key={row} className="flex items-center justify-between py-4">
              <div className="space-y-2">
                <div className="h-4 w-44 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-3 w-64 rounded bg-slate-100 dark:bg-slate-800/70" />
              </div>
              <div className="h-9 w-28 rounded-2xl bg-slate-200 dark:bg-slate-800" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PageSkeleton({ pathname }: { pathname: string }) {
  if (pathname.startsWith('/calendar')) return <CalendarSkeleton />;
  if (pathname.startsWith('/stats')) return <StatsSkeleton />;
  if (pathname.startsWith('/settings')) return <SettingsSkeleton />;
  return <TasksSkeleton />;
}
