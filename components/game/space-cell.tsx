import { ColorBand } from "./color-band";
import { HousesDisplay } from "./houses-display";
import { MortgagedIndicator } from "./mortgaged-indicator";
import { PlayerToken } from "./player-token";

type SpaceCellProps = {
  name: string;
  spaceId: number;
  colorBand: string | null;
  mortgaged: boolean;
  houses: number;
  price?: number;
  rent?: number;
  ownerIndex: number | null;
  actionType?: "buy" | "rent" | "tax" | "jail" | null;
};

const ACTION_BORDER_COLORS: Record<string, string> = {
  buy: "ring-4 ring-inset ring-emerald-400",
  rent: "ring-4 ring-inset ring-red-400",
  tax: "ring-4 ring-inset ring-amber-400",
  jail: "ring-4 ring-inset ring-purple-400",
};

export function SpaceCell({
  name,
  spaceId,
  colorBand,
  mortgaged,
  houses,
  price,
  rent,
  ownerIndex,
  actionType,
}: SpaceCellProps) {
  const actionClass = actionType ? ACTION_BORDER_COLORS[actionType] : "";

  return (
    <div
      className={`cell-board ${mortgaged ? "cell-board-mortgaged" : ""} ${actionClass}`}
    >
      {colorBand && <ColorBand color={colorBand} mortgaged={mortgaged} />}
      {mortgaged && <MortgagedIndicator />}
      <HousesDisplay count={houses} hasColorBand={!!colorBand} />

      <div
        className={`font-semibold leading-tight ${colorBand && !houses ? "mt-3" : ""} ${
          mortgaged ? "mt-6" : ""
        }`}
      >
        {name}
      </div>

      {price !== undefined && rent !== undefined && (
        <div className="t-muted-sm">
          ${price} |{" "}
          <span
            className={
              mortgaged
                ? "text-red-400 line-through"
                : houses > 0
                  ? "text-green-400"
                  : ""
            }
          >
            R${rent}
          </span>
        </div>
      )}

      {ownerIndex !== null && (
        <div className="mt-auto">
          <PlayerToken playerIndex={ownerIndex} size="md" />
        </div>
      )}

      <div className="absolute bottom-0 right-1 t-caption">{spaceId}</div>
    </div>
  );
}
