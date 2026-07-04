import React from "react";

/**
 * Small pill badge indicating directive status.
 * Statuses: "Completed" | "On Track" | "At Risk" | "Delayed"
 */
const styleMap = {
  Completed: "nx-chip nx-chip-completed",
  "On Track": "nx-chip nx-chip-ontrack",
  "At Risk": "nx-chip nx-chip-atrisk",
  Delayed: "nx-chip nx-chip-delayed",
};

const dotMap = {
  Completed: "nx-dot-completed",
  "On Track": "nx-dot-ontrack",
  "At Risk": "nx-dot-atrisk",
  Delayed: "nx-dot-delayed",
};

export default function StatusBadge({ status, size = "md" }) {
  const cls = styleMap[status] || "nx-chip nx-chip-ontrack";
  const dot = dotMap[status] || "nx-dot-ontrack";
  return (
    <span
      className={cls}
      style={size === "sm" ? { fontSize: "10px", padding: "3px 8px" } : undefined}
      data-testid={`status-badge-${status.replace(/\s+/g, "-").toLowerCase()}`}
    >
      <span className={`nx-dot ${dot}`} />
      {status}
    </span>
  );
}

export const STATUS_COLORS = {
  Completed: "#08786E",
  "On Track": "#2563EB",
  "At Risk": "#C86A00",
  Delayed: "#B42318",
};
