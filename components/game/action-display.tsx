type ActionDisplayProps = {
  action: string;
};

export function ActionDisplay({ action }: ActionDisplayProps) {
  return (
    <div className="action-display">
      {action}
    </div>
  );
}
