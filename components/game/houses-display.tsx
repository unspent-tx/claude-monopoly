type HousesDisplayProps = {
  count: number;
  hasColorBand?: boolean;
};

export function HousesDisplay({ count, hasColorBand }: HousesDisplayProps) {
  if (count === 0) return null;

  return (
    <div className={`flex gap-1 items-end ${hasColorBand ? "mt-3" : ""}`}>
      {count < 5 ? (
        [...Array(count)].map((_, i) => (
          <span key={i} className="text-base leading-none">🏠</span>
        ))
      ) : (
        <span className="text-xl leading-none">🏨</span>
      )}
    </div>
  );
}
