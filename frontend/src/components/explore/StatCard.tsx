type StatCardProps = {
  label: string;
  value: React.ReactNode;
  valueClassName?: string;
};

export default function StatCard({ label, value, valueClassName = "text-text" }: StatCardProps) {
  return (
    <div className="bg-bg border border-border rounded-lg p-3">
      <p className="font-mono text-xs text-muted">{label}</p>
      <p className={`mt-1 font-mono ${valueClassName}`}>{value}</p>
    </div>
  );
}