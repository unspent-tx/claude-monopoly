type StatsRowProps = {
  propertyCount: number;
  houseCount: number;
  hotelCount: number;
};

const DeedIcon = () => (
  <svg viewBox="0 0 16 16" fill="currentColor" className="player-stats__icon">
    <rect x="2" y="1" width="12" height="14" rx="1" />
  </svg>
);

const HouseIcon = () => (
  <svg viewBox="0 0 16 16" fill="currentColor" className="player-stats__icon">
    <path d="M8 2L2 7v7h4v-4h4v4h4V7L8 2z" />
  </svg>
);

const HotelIcon = () => (
  <svg viewBox="0 0 16 16" fill="currentColor" className="player-stats__icon">
    <path d="M3 14V5l5-3 5 3v9H3zm3-7h1v1H6V7zm3 0h1v1H9V7zm-3 3h1v1H6v-1zm3 0h1v1H9v-1z" />
  </svg>
);

export function StatsRow({ propertyCount, houseCount, hotelCount }: StatsRowProps) {
  return (
    <div className="player-stats">
      <span className={`player-stats__item ${propertyCount === 0 ? "player-stats__item--empty" : ""}`}>
        <DeedIcon />
        <span className="player-stats__value">{propertyCount}</span>
      </span>
      <span className={`player-stats__item ${houseCount === 0 ? "player-stats__item--empty" : ""}`}>
        <HouseIcon />
        <span className="player-stats__value">{houseCount}</span>
      </span>
      <span className={`player-stats__item ${hotelCount === 0 ? "player-stats__item--empty" : ""}`}>
        <HotelIcon />
        <span className="player-stats__value">{hotelCount}</span>
      </span>
    </div>
  );
}
