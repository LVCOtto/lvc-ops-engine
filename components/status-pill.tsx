interface StatusPillProps {
  label: string;
  tone?: "slate" | "amber" | "green" | "red" | "blue";
}

const toneStyles = {
  slate: "bg-slate-200 text-slate-700",
  amber: "bg-amber-100 text-amber-700",
  green: "bg-green-100 text-green-700",
  red: "bg-red-100 text-red-700",
  blue: "bg-blue-100 text-blue-700",
};

export default function StatusPill({
  label,
  tone = "slate",
}: StatusPillProps) {
  const styles = toneStyles[tone];

  return (
    <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${styles}`}>
      {label}
    </span>
  );
}
