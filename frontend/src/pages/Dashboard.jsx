import React, { useEffect, useMemo, useState } from "react";
import { Sparkles, ChevronRight } from "lucide-react";
import UgandaMap from "../components/UgandaMap";
import DirectiveSidePanel from "../components/DirectiveSidePanel";
import BriefingModal from "../components/BriefingModal";
import StatusBadge from "../components/StatusBadge";
import { fetchDirectives } from "../lib/api";
import { useRole } from "../lib/roleContext";

/**
 * Main dashboard page — interactive Uganda map + directive side panel + KPIs.
 */
export default function Dashboard() {
  const { isPresidential, ministry } = useRole();
  const [directives, setDirectives] = useState([]);
  const [selected, setSelected] = useState(null);
  const [briefingOpen, setBriefingOpen] = useState(false);

  useEffect(() => {
    const params = !isPresidential && ministry ? { ministry } : {};
    fetchDirectives(params).then((data) => {
      setDirectives(data);
      setSelected(null);
    });
  }, [isPresidential, ministry]);

  const stats = useMemo(() => {
    const total = directives.length;
    const by = (s) => directives.filter((d) => d.status === s).length;
    const avg = total
      ? Math.round(
          directives.reduce((sum, d) => sum + d.completion, 0) / total
        )
      : 0;
    return {
      total,
      completed: by("Completed"),
      on_track: by("On Track"),
      at_risk: by("At Risk"),
      delayed: by("Delayed"),
      avg,
    };
  }, [directives]);

  return (
    <div className="max-w-[1400px] mx-auto px-6 py-6 nx-fade-in">
      {/* Header row */}
      <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
        <div>
          <div className="mono nx-eyebrow">
            {isPresidential
              ? "Executive Oversight · Republic of Uganda"
              : `Ministry Officer · ${ministry}`}
          </div>
          <h1
            className="text-[26px] sm:text-[30px] font-semibold tracking-tight mt-1"
            style={{ color: "var(--nexus-text)" }}
            data-testid="dashboard-title"
          >
            National Directive Tracker
          </h1>
          <p
            className="text-[13.5px] mt-1"
            style={{ color: "var(--nexus-text-muted)" }}
          >
            Live geographic view of Presidential Directives under NDP&nbsp;III.
            Click a marker to inspect status.
          </p>
        </div>
        <button
          className="nx-btn nx-btn-primary"
          onClick={() => setBriefingOpen(true)}
          data-testid="generate-briefing-btn"
        >
          <Sparkles size={14} />
          Generate AI Briefing
        </button>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-5">
        <Kpi label="Directives" value={stats.total} testId="kpi-total" />
        <Kpi
          label="Completed"
          value={stats.completed}
          color="var(--nexus-status-completed)"
          testId="kpi-completed"
        />
        <Kpi
          label="On Track"
          value={stats.on_track}
          color="var(--nexus-status-ontrack)"
          testId="kpi-ontrack"
        />
        <Kpi
          label="At Risk"
          value={stats.at_risk}
          color="var(--nexus-status-atrisk)"
          testId="kpi-atrisk"
        />
        <Kpi
          label="Delayed"
          value={stats.delayed}
          color="var(--nexus-status-delayed)"
          testId="kpi-delayed"
        />
      </div>

      {/* Map + Side panel */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-5">
        <div className="nx-card p-4">
          <div className="flex items-center justify-between mb-2">
            <div>
              <span className="mono nx-eyebrow">Live map</span>
              <div
                className="text-[13.5px] font-medium"
                style={{ color: "var(--nexus-text)" }}
              >
                {directives.length} directive
                {directives.length === 1 ? "" : "s"} shown
              </div>
            </div>
            <MapLegend />
          </div>
          <UgandaMap
            directives={directives}
            selectedId={selected?.id}
            onSelect={setSelected}
          />
        </div>

        <div className="min-h-[400px]">
          {selected ? (
            <DirectiveSidePanel
              directive={selected}
              onClose={() => setSelected(null)}
            />
          ) : (
            <EmptyPanel directives={directives} onPick={setSelected} />
          )}
        </div>
      </div>

      <BriefingModal
        open={briefingOpen}
        onClose={() => setBriefingOpen(false)}
      />
    </div>
  );
}

function Kpi({ label, value, color, testId }) {
  return (
    <div className="nx-card px-4 py-3" data-testid={testId}>
      <div className="mono nx-eyebrow">{label}</div>
      <div
        className="mono text-[26px] font-medium mt-1 leading-none"
        style={{ color: color || "var(--nexus-text)" }}
      >
        {value}
      </div>
    </div>
  );
}

function MapLegend() {
  const items = [
    { s: "Completed", c: "#08786E" },
    { s: "On Track", c: "#2563EB" },
    { s: "At Risk", c: "#C86A00" },
    { s: "Delayed", c: "#B42318" },
  ];
  return (
    <div className="flex flex-wrap items-center gap-3">
      {items.map((i) => (
        <div key={i.s} className="flex items-center gap-1.5">
          <span
            className="inline-block w-2 h-2 rounded-full"
            style={{ background: i.c }}
          />
          <span
            className="text-[11px]"
            style={{ color: "var(--nexus-text-muted)" }}
          >
            {i.s}
          </span>
        </div>
      ))}
    </div>
  );
}

function EmptyPanel({ directives, onPick }) {
  const highlights = useMemo(() => {
    const sorted = [...directives];
    const del = sorted.filter((d) => d.status === "Delayed");
    const atr = sorted.filter((d) => d.status === "At Risk");
    const flagged = del.concat(atr).slice(0, 4);
    return flagged;
  }, [directives]);

  return (
    <div
      className="nx-card p-5 h-full flex flex-col"
      data-testid="dashboard-empty-panel"
    >
      <span className="mono nx-eyebrow">Requires attention</span>
      <p
        className="text-[12.5px] mt-1 mb-3"
        style={{ color: "var(--nexus-text-muted)" }}
      >
        Directives flagged Delayed or At Risk. Click any marker to inspect.
      </p>
      <div className="flex flex-col divide-y" style={{ borderColor: "var(--nexus-border)" }}>
        {highlights.length === 0 && (
          <div
            className="py-8 text-center text-[13px]"
            style={{ color: "var(--nexus-text-muted)" }}
          >
            All directives in scope are Completed or On Track.
          </div>
        )}
        {highlights.map((d) => (
          <button
            key={d.id}
            onClick={() => onPick(d)}
            className="w-full py-3 flex items-start justify-between gap-3 text-left hover:bg-[#F7F5F1] px-1 rounded-md"
            data-testid={`highlight-${d.id}`}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="mono text-[10.5px]" style={{ color: "var(--nexus-text-muted)" }}>{d.id}</span>
                <StatusBadge status={d.status} size="sm" />
              </div>
              <div
                className="text-[13px] font-medium truncate mt-0.5"
                style={{ color: "var(--nexus-text)" }}
              >
                {d.title}
              </div>
              <div
                className="text-[11.5px]"
                style={{ color: "var(--nexus-text-muted)" }}
              >
                {d.ministry}
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <span
                className="mono text-[13px] font-medium"
                style={{ color: "var(--nexus-text)" }}
              >
                {d.completion}%
              </span>
              <ChevronRight size={14} color="#8E9196" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
