import React, { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
  PieChart,
  Pie,
  Legend,
} from "recharts";
import {
  fetchByMinistry,
  fetchByStatus,
  fetchDirectives,
} from "../lib/api";
import { STATUS_COLORS } from "../components/StatusBadge";
import { useRole } from "../lib/roleContext";

/**
 * Analytics — completion by ministry (bar) + status distribution (donut).
 */
export default function Analytics() {
  const { isPresidential, ministry: activeMinistry } = useRole();
  const [byMinistry, setByMinistry] = useState([]);
  const [byStatus, setByStatus] = useState([]);
  const [scoped, setScoped] = useState([]);

  useEffect(() => {
    fetchByMinistry().then(setByMinistry);
    fetchByStatus().then(setByStatus);
  }, []);

  useEffect(() => {
    const params = !isPresidential && activeMinistry
      ? { ministry: activeMinistry }
      : {};
    fetchDirectives(params).then(setScoped);
  }, [isPresidential, activeMinistry]);

  // If in ministry mode, recompute status distribution from scoped data.
  const scopedByStatus = React.useMemo(() => {
    if (isPresidential) return byStatus;
    const counts = { Completed: 0, "On Track": 0, "At Risk": 0, Delayed: 0 };
    scoped.forEach((d) => (counts[d.status] = (counts[d.status] || 0) + 1));
    return Object.entries(counts).map(([status, count]) => ({ status, count }));
  }, [isPresidential, byStatus, scoped]);

  const totalDirs = scopedByStatus.reduce((s, i) => s + i.count, 0);

  return (
    <div className="max-w-[1400px] mx-auto px-6 py-6 nx-fade-in">
      <div className="mb-5">
        <span className="mono nx-eyebrow">Analytics</span>
        <h1
          className="text-[26px] font-semibold tracking-tight mt-1"
          style={{ color: "var(--nexus-text)" }}
        >
          Performance Overview
        </h1>
        <p
          className="text-[13.5px] mt-1"
          style={{ color: "var(--nexus-text-muted)" }}
        >
          Completion rates and status distribution across the NDP III directive
          portfolio.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Bar chart — completion by ministry */}
        <div
          className="nx-card p-5 lg:col-span-2"
          data-testid="chart-by-ministry"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <span className="mono nx-eyebrow">Completion by ministry</span>
              <div
                className="text-[15px] font-semibold mt-0.5"
                style={{ color: "var(--nexus-text)" }}
              >
                Average % complete
              </div>
            </div>
            <span
              className="mono text-[10.5px]"
              style={{ color: "var(--nexus-text-muted)" }}
            >
              {byMinistry.length} ministries
            </span>
          </div>
          <div style={{ width: "100%", height: Math.max(380, byMinistry.length * 32) }}>
            <ResponsiveContainer>
              <BarChart
                data={byMinistry}
                layout="vertical"
                margin={{ top: 8, right: 32, left: 8, bottom: 8 }}
              >
                <CartesianGrid
                  strokeDasharray="2 4"
                  horizontal={false}
                  stroke="#EDEBE6"
                />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tick={{ fontSize: 11, fill: "#6B6E73" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v}%`}
                />
                <YAxis
                  type="category"
                  dataKey="ministry"
                  width={190}
                  tick={{ fontSize: 11, fill: "#1C1F22" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "rgba(8,120,110,0.05)" }}
                  contentStyle={{
                    borderRadius: 8,
                    border: "1px solid #E6E4E0",
                    fontSize: 12,
                    boxShadow: "0 4px 20px rgba(28,31,34,0.06)",
                  }}
                  formatter={(v, _n, ctx) => [
                    `${v}%`,
                    `${ctx.payload.directive_count} directive${
                      ctx.payload.directive_count === 1 ? "" : "s"
                    }`,
                  ]}
                />
                <Bar
                  dataKey="avg_completion"
                  radius={[0, 6, 6, 0]}
                  fill="var(--nexus-primary)"
                  barSize={14}
                >
                  {byMinistry.map((_, i) => (
                    <Cell
                      key={i}
                      fill={
                        i % 3 === 0
                          ? "#08786E"
                          : i % 3 === 1
                          ? "#0A9C8E"
                          : "#0FB8A6"
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Donut — status distribution */}
        <div className="nx-card p-5" data-testid="chart-by-status">
          <div className="flex items-center justify-between mb-4">
            <div>
              <span className="mono nx-eyebrow">By status</span>
              <div
                className="text-[15px] font-semibold mt-0.5"
                style={{ color: "var(--nexus-text)" }}
              >
                {totalDirs} directive{totalDirs === 1 ? "" : "s"}
              </div>
            </div>
          </div>
          <div style={{ width: "100%", height: 240 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={scopedByStatus}
                  dataKey="count"
                  nameKey="status"
                  innerRadius={54}
                  outerRadius={82}
                  paddingAngle={2}
                  stroke="#FAFAF9"
                  strokeWidth={2}
                >
                  {scopedByStatus.map((entry) => (
                    <Cell
                      key={entry.status}
                      fill={STATUS_COLORS[entry.status] || "#8E9196"}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: 8,
                    border: "1px solid #E6E4E0",
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 space-y-2">
            {scopedByStatus.map((s) => (
              <div
                key={s.status}
                className="flex items-center justify-between text-[13px]"
                data-testid={`status-legend-${s.status.replace(/\s+/g, "-").toLowerCase()}`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-sm"
                    style={{ background: STATUS_COLORS[s.status] }}
                  />
                  <span style={{ color: "var(--nexus-text)" }}>{s.status}</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span
                    className="mono text-[13px] font-medium"
                    style={{ color: "var(--nexus-text)" }}
                  >
                    {s.count}
                  </span>
                  <span
                    className="mono text-[11px]"
                    style={{ color: "var(--nexus-text-muted)" }}
                  >
                    {totalDirs
                      ? `${Math.round((s.count / totalDirs) * 100)}%`
                      : "0%"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
