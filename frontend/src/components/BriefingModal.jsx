import React, { useEffect, useState } from "react";
import { X, Sparkles, Loader2, Printer } from "lucide-react";
import { generateBriefing } from "../lib/api";
import { useRole } from "../lib/roleContext";

/**
 * Modal that shows a formatted, memo-style AI briefing.
 * The backend produces a deterministic templated memo (Markdown-ish),
 * we render it with lightweight formatting.
 */
export default function BriefingModal({ open, onClose }) {
  const { role, ministry } = useRole();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    setData(null);

    // Small artificial delay to convey "AI generating" feel — but keep it fast.
    const delay = new Promise((r) => setTimeout(r, 650));
    Promise.all([
      generateBriefing({ role, ministry: role === "ministry" ? ministry : null }),
      delay,
    ])
      .then(([res]) => {
        if (!cancelled) setData(res);
      })
      .catch(() => {
        if (!cancelled)
          setData({ memo: "Failed to generate briefing.", stats: null });
      })
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [open, role, ministry]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 nx-fade-in"
      style={{ background: "rgba(28,31,34,0.55)", backdropFilter: "blur(3px)" }}
      onClick={onClose}
      data-testid="briefing-modal"
    >
      <div
        className="nx-card w-full max-w-2xl max-h-[88vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <header
          className="flex items-center justify-between px-6 py-4 border-b"
          style={{ borderColor: "var(--nexus-border)" }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-md flex items-center justify-center"
              style={{ background: "var(--nexus-primary)" }}
            >
              <Sparkles size={16} color="#08FFAA" strokeWidth={2.2} />
            </div>
            <div>
              <div className="text-[15px] font-semibold"
                   style={{ color: "var(--nexus-text)" }}>
                AI Executive Briefing
              </div>
              <div className="mono text-[11px]"
                   style={{ color: "var(--nexus-text-muted)" }}>
                APEX NEXUS · Auto-generated memorandum
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              className="p-1.5 rounded-md hover:bg-black/5 transition-colors"
              onClick={() => window.print()}
              aria-label="Print"
              data-testid="briefing-print-btn"
            >
              <Printer size={16} color="#6B6E73" />
            </button>
            <button
              className="p-1.5 rounded-md hover:bg-black/5 transition-colors"
              onClick={onClose}
              aria-label="Close"
              data-testid="briefing-close-btn"
            >
              <X size={16} color="#6B6E73" />
            </button>
          </div>
        </header>

        <div className="px-6 py-6 overflow-y-auto flex-1"
             data-testid="briefing-body">
          {loading && (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <Loader2
                className="animate-spin"
                size={22}
                color="var(--nexus-primary)"
              />
              <div className="mono text-[11px]"
                   style={{ color: "var(--nexus-text-muted)" }}>
                Synthesising directive state · aggregating KPIs · drafting memo…
              </div>
            </div>
          )}
          {!loading && data && (
            <>
              {data.stats && (
                <div
                  className="grid grid-cols-4 gap-3 mb-5 pb-5 border-b"
                  style={{ borderColor: "var(--nexus-border)" }}
                >
                  <Stat label="Total" value={data.stats.total} />
                  <Stat label="Completed" value={data.stats.completed}
                        color="var(--nexus-status-completed)" />
                  <Stat label="At risk" value={data.stats.at_risk}
                        color="var(--nexus-status-atrisk)" />
                  <Stat label="Delayed" value={data.stats.delayed}
                        color="var(--nexus-status-delayed)" />
                </div>
              )}
              <MemoText text={data.memo} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, color }) {
  return (
    <div>
      <div className="mono nx-eyebrow">{label}</div>
      <div
        className="mono text-2xl font-medium mt-0.5"
        style={{ color: color || "var(--nexus-text)" }}
      >
        {value}
      </div>
    </div>
  );
}

// Very small formatter: bold **x** and italic *x*, keep line breaks.
function MemoText({ text }) {
  const lines = text.split("\n");
  return (
    <div
      className="text-[14px] leading-[1.7]"
      style={{ color: "var(--nexus-text)", fontFamily: "'Sora', sans-serif" }}
    >
      {lines.map((line, i) => {
        if (line.trim() === "---")
          return (
            <hr
              key={i}
              className="my-4"
              style={{ borderColor: "var(--nexus-border)" }}
            />
          );
        if (!line.trim()) return <div key={i} className="h-2" />;
        return (
          <div key={i} className="my-0.5" dangerouslySetInnerHTML={{
            __html: formatInline(line),
          }} />
        );
      })}
    </div>
  );
}

function formatInline(str) {
  // Escape HTML first (small demo — inputs are backend-controlled).
  const esc = str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return esc
    .replace(/\*\*(.+?)\*\*/g, '<strong style="color:#1C1F22;font-weight:600">$1</strong>')
    .replace(/\*(.+?)\*/g, '<em style="color:#6B6E73">$1</em>');
}
