import { AllianceItem } from "./alliance-item";

type Alliance = {
  playerName: string;
  status: string;
  note?: string;
};

type AllianceListProps = {
  alliances: Alliance[];
};

export function AllianceList({ alliances }: AllianceListProps) {
  if (!alliances.length) return null;

  return (
    <div className="alliance-list">
      {alliances.map((a, i) => (
        <AllianceItem
          key={i}
          playerName={a.playerName}
          status={a.status as "ally" | "temporary_ally" | "neutral" | "enemy" | "target" | "betrayed"}
          note={a.note}
        />
      ))}
    </div>
  );
}
