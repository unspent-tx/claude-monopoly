type ColorBandProps = {
  color: string;
  mortgaged?: boolean;
};

export function ColorBand({ color, mortgaged }: ColorBandProps) {
  return (
    <div
      className="absolute top-0 left-0 right-0 h-3"
      style={{ backgroundColor: mortgaged ? "#555" : color }}
    />
  );
}
