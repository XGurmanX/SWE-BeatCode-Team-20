type UnitDescriptionProps = {
  description: string;
};

export default function UnitDescription({ description }: UnitDescriptionProps) {
  return (
    <div className="flex flex-col gap-3 p-6 pb-4">
      <h3 className="text-lg font-semibold text-text">Description</h3>
      <div className="bg-bg border border-border rounded-lg p-4">
        <p className="font-mono text-sm leading-relaxed text-muted">{description}</p>
      </div>
    </div>
  );
}