type ColorTrackerProps = {
  colorOrder: readonly string[];
  colorGroups: Record<string, number[]>;
  colorMap: Record<string, string>;
  ownedIds: number[];
};

export function ColorTracker({
  colorOrder,
  colorGroups,
  colorMap,
  ownedIds,
}: ColorTrackerProps) {
  return (
    <div className="color-tracker">
      {colorOrder.map((color) => {
        const groupIds = colorGroups[color];
        const owned = groupIds.filter((id) => ownedIds.includes(id));
        const isMonopoly = owned.length === groupIds.length && owned.length > 0;

        return (
          <div
            key={color}
            className={`color-tracker__group ${isMonopoly ? "color-tracker__group--monopoly" : ""}`}
          >
            {groupIds.map((id) => {
              const isOwned = ownedIds.includes(id);
              return (
                <div
                  key={id}
                  className={`color-tracker__slot ${isOwned ? "color-tracker__slot--owned" : ""}`}
                  style={{
                    backgroundColor: isOwned ? colorMap[color] : undefined,
                    borderColor: colorMap[color],
                  }}
                />
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
