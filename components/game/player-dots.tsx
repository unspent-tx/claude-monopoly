type PlayerDotsProps = {
  colors: string[];
};

export function PlayerDots({ colors }: PlayerDotsProps) {
  if (!colors.length) return null;

  return (
    <div className="flex gap-0.5 mt-auto flex-wrap">
      {colors.map((color, i) => (
        <div
          key={i}
          className="dot-sm"
          style={{ backgroundColor: color }}
        />
      ))}
    </div>
  );
}
