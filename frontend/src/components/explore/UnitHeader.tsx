type UnitHeaderProps = {
  title: string;
};

export default function UnitHeader({ title }: UnitHeaderProps) {
  return (
    <div className="shrink-0 px-6 pt-6 pb-5 border-b border-border">
      <p className="font-mono text-xs text-muted tracking-wide">Unit Overview</p>
      <h2 className="mt-1 text-3xl font-bold text-text">{title}</h2>
    </div>
  );
}