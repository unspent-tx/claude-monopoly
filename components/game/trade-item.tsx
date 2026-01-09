import { PlayerToken } from "./player-token";

type TradeOffer = {
  properties: string[];
  money: number;
};

type BoardSpace = {
  name: string;
  property?: {
    color: string;
  };
};

type TradeItemProps = {
  from: string;
  to: string;
  fromIndex: number;
  toIndex: number;
  offering: TradeOffer;
  requesting: TradeOffer;
  message: string;
  status: "accepted" | "rejected" | "pending";
  board: BoardSpace[];
  colorMap: Record<string, string>;
};

export function getPropertyColor(
  propName: string,
  board: BoardSpace[],
  colorMap: Record<string, string>
): string | null {
  const space = board.find((s) => s.name === propName);
  return space?.property?.color ? colorMap[space.property.color] : null;
}

function PropertyChip({
  name,
  color,
}: {
  name: string;
  color: string;
}) {
  // Shorten property names for compact display
  const shortName = name
    .replace(" Avenue", "")
    .replace(" Place", "")
    .replace(" Railroad", " RR")
    .replace(" Gardens", "")
    .replace("Mediterranean", "Med")
    .replace("Connecticut", "Conn")
    .replace("Pennsylvania", "Penn")
    .replace("North Carolina", "N.C.")
    .replace("Atlantic", "Atl")
    .replace("Pacific", "Pac")
    .replace("Marvin", "Marv")
    .replace("Ventnor", "Vent")
    .replace("Tennessee", "Tenn")
    .replace("Kentucky", "Kent")
    .replace("Virginia", "VA")
    .replace("St. James", "St.J")
    .replace("St. Charles", "St.C")
    .replace("Illinois", "Ill")
    .replace("Indiana", "Ind")
    .replace("Oriental", "Orient")
    .replace("Vermont", "VT")
    .replace("States", "St")
    .replace("Electric Company", "Elec")
    .replace("Water Works", "Water")
    .replace("Boardwalk", "Boardwalk")
    .replace("Park Place", "Park");

  return (
    <span className="trade-item__property" title={name}>
      <span className="trade-item__color" style={{ backgroundColor: color }} />
      {shortName}
    </span>
  );
}

function OfferColumn({
  offer,
  board,
  colorMap,
  type,
}: {
  offer: TradeOffer;
  board: BoardSpace[];
  colorMap: Record<string, string>;
  type: "give" | "get";
}) {
  const hasProperties = offer.properties.length > 0;
  const hasMoney = offer.money > 0;
  const isEmpty = !hasProperties && !hasMoney;

  return (
    <div className={`trade-item__column trade-item__column--${type}`}>
      <div className="trade-item__column-label">
        {type === "give" ? "GAVE" : "GOT"}
      </div>
      <div className="trade-item__column-content">
        {isEmpty && <span className="text-gray-600">—</span>}
        {hasMoney && (
          <span className="trade-item__money">
            ${offer.money.toLocaleString()}
          </span>
        )}
        {hasProperties && offer.properties.map((prop, i) => {
          const color = getPropertyColor(prop, board, colorMap) || "#666";
          return <PropertyChip key={i} name={prop} color={color} />;
        })}
      </div>
    </div>
  );
}

export function TradeItem({
  from,
  fromIndex,
  offering,
  requesting,
  status,
  board,
  colorMap,
}: TradeItemProps) {
  const safeOffering = offering || { properties: [], money: 0 };
  const safeRequesting = requesting || { properties: [], money: 0 };

  const statusIcon = status === "accepted" ? "✓" : status === "rejected" ? "×" : "○";
  const statusClass = status === "accepted"
    ? "trade-item__status--accepted"
    : status === "rejected"
    ? "trade-item__status--rejected"
    : "trade-item__status--pending";

  return (
    <div className="trade-item">
      <div className="trade-item__header">
        <span className={`trade-item__status ${statusClass}`}>{statusIcon}</span>
        <span className="trade-item__player">
          <PlayerToken playerIndex={fromIndex} size="sm" /> {from}
        </span>
      </div>
      <div className="trade-item__columns">
        <OfferColumn offer={safeOffering} board={board} colorMap={colorMap} type="give" />
        <OfferColumn offer={safeRequesting} board={board} colorMap={colorMap} type="get" />
      </div>
    </div>
  );
}
