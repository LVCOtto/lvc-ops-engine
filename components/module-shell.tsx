import Link from "next/link";
import { ReactNode } from "react";

interface ModuleShellProps {
  eyebrow: string;
  title: string;
  description: string;
  backHref: string;
  backLabel: string;
  children: ReactNode;
}

export default function ModuleShell({
  eyebrow,
  title,
  description,
  backHref,
  backLabel,
  children,
}: ModuleShellProps) {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-6 py-12">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-slate-500">
            {eyebrow}
          </p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight">{title}</h1>
          <p className="mt-4 max-w-3xl text-lg text-slate-600">
            {description}
          </p>
        </div>

        <div>
          <Link
            href={backHref}
            className="inline-flex rounded-xl bg-slate-200 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-300"
          >
            {backLabel}
          </Link>
        </div>

        {children}
      </div>
    </main>
  );
}
