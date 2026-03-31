import Link from "next/link";
import { moduleRegistry } from "@/lib/module-registry";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-12">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-slate-500">
            LVC Ops Engine
          </p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight">
            Central Operations Engine
          </h1>
          <p className="mt-4 max-w-3xl text-lg text-slate-600">
            Modular AI and automation platform for routing cases, running
            specialist workflows, and producing tracked outputs.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Active modules</p>
            <p className="mt-2 text-3xl font-semibold">{moduleRegistry.length}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">First live test</p>
            <p className="mt-2 text-xl font-semibold">Missing Part Numbers</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">System mode</p>
            <p className="mt-2 text-xl font-semibold">Foundation Build</p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-semibold">Next actions</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-700">
            <li>Set up the first module workspace.</li>
            <li>Define the case intake shape.</li>
            <li>Connect the AI layer for controlled outputs.</li>
          </ul>

          <div className="mt-6 flex gap-3">
            <Link
              href="/modules"
              className="inline-flex rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
            >
              View modules
            </Link>
            <Link
              href="/modules/missing-part-numbers/intake"
              className="inline-flex rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50"
            >
              Open first intake view
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}