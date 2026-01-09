type ShamePanelProps = {
  cheaters: string[];
};

export function ShamePanel({ cheaters }: ShamePanelProps) {
  if (!cheaters.length) return null;

  return (
    <div className="w-48 shrink-0">
      <div className="panel-error">
        <h2 className="font-bold mb-2 text-red-400">Wall of Shame</h2>
        <div className="text-xs text-red-300">
          {cheaters.map((name, i) => (
            <span key={i} className="inline-block mr-2">
              {name}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
