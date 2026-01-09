type BarProps = {
  value: number;
  color: string;
  label?: string;
};

export function Bar({ value, color, label }: BarProps) {
  return (
    <div>
      {label && (
        <div className="flex justify-between text-xs text-gray-400 mb-1">
          <span className="font-semibold">{label}</span>
          <span className="font-bold">{value}%</span>
        </div>
      )}
      <div className="bar-track">
        <div
          className="bar-fill"
          style={{ width: `${value}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
