import Link from "next/link";
import { moduleRegistry } from "@/lib/module-registry";

export default function ModulesPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium uppercase tracking-wide text-slate-500">
              LVC Ops Engine
            </p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight">Modules</h1>
            <p className="mt-4 max-w-3xl text-lg text-slate-600">
              Each capability lives as a separate module so the system can grow
              cleanly over time. Use module pages to inspect case queues, run
              AI processing, view run history, and monitor runtime metrics.
            </p>
          </div>

          <Link
            href="/"
            className="inline-flex rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100"
          >
            Back to dashboard
          </Link>
        </div>

        <div className="grid gap-4">
          {moduleRegistry.map((module) => (
            <div
              key={module.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm uppercase tracking-wide text-slate-500">
                    {module.department}
                  </p>
                  <h2 className="mt-1 text-2xl font-semibold">{module.name}</h2>
                  <p className="mt-2 text-slate-600">{module.description}</p>
                  <p className="mt-3 text-sm text-slate-500">
                    Status: {module.status}
                  </p>
                </div>

                <Link
                  href={module.route}
                  className="inline-flex rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
                >
                  Open module
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}