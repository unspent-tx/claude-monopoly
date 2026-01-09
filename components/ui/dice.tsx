type DiceProps = {
  roll: [number, number];
};

export function Dice({ roll }: DiceProps) {
  return (
    <div className="flex gap-1">
      <div className="dice">
        {roll[0]}
      </div>
      <div className="dice">
        {roll[1]}
      </div>
    </div>
  );
}
