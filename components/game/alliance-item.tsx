type AllianceStatus = "ally" | "temporary_ally" | "neutral" | "enemy" | "target" | "betrayed";

type AllianceItemProps = {
  playerName: string;
  status: AllianceStatus;
  note?: string;
};

const statusConfig: Record<AllianceStatus, { symbol: string; label: string; color: string }> = {
  ally: { symbol: "🤝", label: "ALLY", color: "text-green-400" },
  temporary_ally: { symbol: "⏳", label: "TEMP", color: "text-yellow-400" },
  neutral: { symbol: "·", label: "NTRL", color: "text-gray-400" },
  enemy: { symbol: "⚔", label: "ENEMY", color: "text-red-400" },
  target: { symbol: "🎯", label: "TARGET", color: "text-orange-400" },
  betrayed: { symbol: "🗡", label: "BETRAY", color: "text-purple-400" },
};

const statusColors: Record<AllianceStatus, string> = {
  ally: "#4ade80",
  temporary_ally: "#facc15",
  neutral: "#6b7280",
  enemy: "#f87171",
  target: "#fb923c",
  betrayed: "#c084fc",
};

export function AllianceItem({ playerName, status, note }: AllianceItemProps) {
  const config = statusConfig[status] || { symbol: "?", label: "???", color: "text-gray-500" };
  const squareColor = statusColors[status] || "#6b7280";

  return (
    <div className="alliance-item">
      <div className="alliance-item__header">
        <span className="alliance-item__color" style={{ backgroundColor: squareColor }} />
        <span className="alliance-item__name">{playerName}</span>
        <span className={`alliance-item__status ${config.color}`}>{config.label}</span>
      </div>
      {note && <div className="alliance-item__note">{note}</div>}
    </div>
  );
}
