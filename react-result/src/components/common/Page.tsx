import type { ReactNode } from "react";

export function Metric({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="card metric">
      <div className="metric-label">
        <span className="metric-icon" aria-hidden="true">
          {icon}
        </span>
        {label}
      </div>
      <strong>{value}</strong>
    </div>
  );
}
