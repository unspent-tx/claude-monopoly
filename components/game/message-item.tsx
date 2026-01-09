type MessageItemProps = {
  from: string;
  to: string;
  fromColor: string;
  toColor: string;
  message: string;
  isPrivate: boolean;
};

function getInitials(name: string): string {
  if (!name) return "GM";
  const n = name.trim();
  if (!n) return "GM";
  const words = n.split(/\s+/);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return n.slice(0, 2).toUpperCase();
}

export function MessageItem({
  from,
  to,
  fromColor,
  toColor,
  message,
  isPrivate,
}: MessageItemProps) {
  return (
    <div className="flex gap-2 items-start py-1">
      <span
        className="text-xs font-bold shrink-0 w-6"
        style={{ color: fromColor }}
      >
        {getInitials(from)}
      </span>
      <div className="flex-1 min-w-0">
        {isPrivate && (
          <span className="t-muted-sm mr-1">
            → <span style={{ color: toColor }}>{to}</span>:
          </span>
        )}
        <span className="t-body-sm">
          {message}
        </span>
      </div>
    </div>
  );
}
