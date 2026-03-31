interface LiveLogTableProps {
  entries: Array<{
    id: string;
    caseId: string;
    jobNumber?: string;
    machineText?: string;
    stage: string;
    status: string;
    detail: string;
    confidence?: string;
    reviewRequired?: boolean;
    updatedAt: string;
  }>;
}

export default function LiveLogTable({ entries }: LiveLogTableProps) {
  if (entries.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold">Live Log</h3>
        <p className="mt-4 text-center text-slate-500">No log entries yet.</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="text-lg font-semibold">Live Log</h3>
      <div className="mt-4 hidden overflow-x-auto lg:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="px-4 py-2 text-left font-medium text-slate-600">Case ID</th>
              <th className="px-4 py-2 text-left font-medium text-slate-600">Job Number</th>
              <th className="px-4 py-2 text-left font-medium text-slate-600">Machine Text</th>
              <th className="px-4 py-2 text-left font-medium text-slate-600">Stage</th>
              <th className="px-4 py-2 text-left font-medium text-slate-600">Status</th>
              <th className="px-4 py-2 text-left font-medium text-slate-600">Detail</th>
              <th className="px-4 py-2 text-left font-medium text-slate-600">Confidence</th>
              <th className="px-4 py-2 text-left font-medium text-slate-600">Review</th>
              <th className="px-4 py-2 text-left font-medium text-slate-600">Updated</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry, idx) => (
              <tr key={entry.id} className={idx % 2 === 0 ? "bg-slate-50" : ""}>
                <td className="px-4 py-2 text-slate-900">{entry.caseId}</td>
                <td className="px-4 py-2 text-slate-700">{entry.jobNumber || "-"}</td>
                <td className="px-4 py-2 text-slate-700 truncate max-w-xs">{entry.machineText || "-"}</td>
                <td className="px-4 py-2 text-slate-700">{entry.stage}</td>
                <td className="px-4 py-2 text-slate-700 font-medium">{entry.status}</td>
                <td className="px-4 py-2 text-slate-600 truncate max-w-sm">{entry.detail}</td>
                <td className="px-4 py-2 text-slate-700">{entry.confidence || "-"}</td>
                <td className="px-4 py-2">{entry.reviewRequired ? "Yes" : "-"}</td>
                <td className="px-4 py-2 text-slate-600 text-xs">{new Date(entry.updatedAt).toLocaleTimeString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 space-y-3 lg:hidden">
        {entries.map((entry) => (
          <div key={entry.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-sm"><strong>Case:</strong> {entry.caseId}</p>
            <p className="text-sm"><strong>Job:</strong> {entry.jobNumber || "-"}</p>
            <p className="text-sm"><strong>Machine:</strong> {entry.machineText || "-"}</p>
            <p className="text-sm"><strong>Stage:</strong> {entry.stage}</p>
            <p className="text-sm"><strong>Status:</strong> {entry.status}</p>
            <p className="text-sm"><strong>Detail:</strong> {entry.detail}</p>
            {entry.confidence && <p className="text-sm"><strong>Confidence:</strong> {entry.confidence}</p>}
            {entry.reviewRequired && <p className="text-sm"><strong>Review Required</strong></p>}
            <p className="text-xs text-slate-500">{new Date(entry.updatedAt).toLocaleString()}</p>
          </div>
        ))}
      </div>
    </div>
  );
}