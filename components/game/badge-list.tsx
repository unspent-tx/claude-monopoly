type BadgeListProps = {
  badges: string[];
};

export function BadgeList({ badges }: BadgeListProps) {
  if (!badges.length) return null;

  return (
    <div className="badge-list">
      {badges.map((text, i) => (
        <span key={i} className="badge-list__item">{text}</span>
      ))}
    </div>
  );
}
