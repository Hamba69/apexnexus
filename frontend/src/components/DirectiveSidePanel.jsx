import React from "react";
import { X, Building2, MapPin, User, CalendarClock } from "lucide-react";
import StatusBadge from "./StatusBadge";

/**
 * Right-hand side panel showing the details of a selected directive.
 */
export default function DirectiveSidePanel({ directive, onClose }) {
  if (!directive) return null;

  return (
    <aside
      className="nx-card nx-slide-in flex flex-col"
      style={{ width: "100%", maxHeight: "100%" }}
      data-testid="directive-side-panel"
    >
      <header className="flex items-start justify-between px-5 pt-5 pb-4 border-b"
              style={{ borderColor: "var(--nexus-border)" }}>
        <div>
          <span className="mono nx-eyebrow">{directive.id}</span>
          <h3 className="text-[19px] font-semibold leading-tight mt-1"
              style={{ color: "var(--nexus-text)" }}
              data-testid="side-panel-title">
            {directive.title}
          </h3>
        </div>
        <button
          className="p-1.5 rounded-md hover:bg-black/5 transition-colors"
          onClick={onClose}
          aria-label="Close panel"
          data-testid="side-panel-close-btn"
        >
          <X size={16} strokeWidth={2} color="#6B6E73" />
        </button>
      </header>

      <div className="px-5 py-4 space-y-5 overflow-y-auto">
        <div>
          <StatusBadge status={directive.status} />
        </div>

        {/* Completion progress */}
        <div>
          <div className="flex items-baseline justify-between mb-2">
            <span className="nx-eyebrow">Completion</span>
            <span className="mono text-2xl font-medium"
                  style={{ color: "var(--nexus-text)" }}
                  data-testid="side-panel-completion">
              {directive.completion}%
            </span>
          </div>
          <div className="h-1.5 rounded-full overflow-hidden"
               style={{ background: "#EFEDE7" }}>
            <div
              style={{
                width: `${directive.completion}%`,
                background: "var(--nexus-primary)",
                height: "100%",
                transition: "width 0.6s ease",
              }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 text-[13px]">
          <Row icon={<Building2 size={14} />} label="Responsible Ministry"
               value={directive.ministry} testId="side-panel-ministry" />
          <Row icon={<MapPin size={14} />} label="Region"
               value={directive.region} testId="side-panel-region" />
          <Row icon={<User size={14} />} label="Lead Officer"
               value={directive.officer} testId="side-panel-officer" />
          <Row icon={<CalendarClock size={14} />} label="Last Update"
               value={new Date(directive.last_update).toLocaleDateString("en-GB", {
                 year: "numeric", month: "short", day: "numeric",
               })} testId="side-panel-last-update" />
        </div>

        <div>
          <span className="nx-eyebrow">Sector</span>
          <p className="text-[13px] mt-1"
             style={{ color: "var(--nexus-text)" }}>{directive.sector}</p>
        </div>

        <div>
          <span className="nx-eyebrow">Situation report</span>
          <p className="text-[13.5px] leading-relaxed mt-1.5"
             style={{ color: "var(--nexus-text-muted)" }}
             data-testid="side-panel-narrative">
            {directive.narrative}
          </p>
        </div>
      </div>
    </aside>
  );
}

function Row({ icon, label, value, testId }) {
  return (
    <div className="flex items-start gap-2">
      <div className="mt-0.5" style={{ color: "var(--nexus-primary)" }}>{icon}</div>
      <div className="flex-1 min-w-0">
        <div className="nx-eyebrow">{label}</div>
        <div className="text-[13px] mt-0.5" style={{ color: "var(--nexus-text)" }}
             data-testid={testId}>
          {value}
        </div>
      </div>
    </div>
  );
}
