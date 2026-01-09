type BadgeProps = {
  text: string;
  color: string;
  bg: string;
};

export function Badge({ text, color, bg }: BadgeProps) {
  return (
    <span className={`badge-pill ${bg} ${color}`}>
      {text}
    </span>
  );
}
