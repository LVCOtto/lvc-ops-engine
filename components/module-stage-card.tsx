import Link from "next/link";
import StatusPill from "./status-pill";

interface ModuleStageCardProps {
  stage: {
    id: string;
    title: string;
    shortDescription: string;
    status: string;
    href: string;
    summaryItems: string[];
  };
  isLast?: boolean;
}

export default function ModuleStageCard({ stage, isLast = false }: ModuleStageCardProps) {
  return (
    <div className="flex items-stretch gap-4">
      <div className="flex-1 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-slate-900">{stage.title}</h3>
          <StatusPill label={stage.status} tone="slate" />
        </div>
        <p className="mt-2 text-slate-600">{stage.shortDescription}</p>
        <div className="mt-4">
          <p className="text-sm font-medium text-slate-500">Summary</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
            {stage.summaryItems.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="mt-6">
          <Link
            href={stage.href}
            className="inline-flex rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
          >
            Open stage
          </Link>
        </div>
      </div>
      {!isLast && (
        <div className="flex items-center px-2">
          <div className="hidden text-slate-300 lg:block text-2xl">→</div>
        </div>
      )}
    </div>
  );
}