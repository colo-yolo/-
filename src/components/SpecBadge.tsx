interface SpecBadgeProps {
  label: string;
}

export function SpecBadge({ label }: SpecBadgeProps) {
  return <span className="badge">{label}</span>;
}
