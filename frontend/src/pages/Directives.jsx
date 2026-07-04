import React, { useEffect, useMemo, useState } from "react";
import { Search, ArrowUpDown, ArrowDown, ArrowUp } from "lucide-react";
import StatusBadge from "../components/StatusBadge";
import DirectiveSidePanel from "../components/DirectiveSidePanel";
import { fetchDirectives, fetchMinistries, fetchRegions } from "../lib/api";
import { useRole } from "../lib/roleContext";

const STATUS_OPTIONS = ["all", "Completed", "On Track", "At Risk", "Delayed"];

/**
 * Filterable, sortable, searchable table of all directives.
 */
export default function Directives() {
  const { isPresidential, ministry: activeMinistry } = useRole();
  const [rows, setRows] = useState([]);
  const [ministries, setMinistries] = useState([]);
  const [regions, setRegions] = useState([]);
  const [selected, setSelected] = useState(null);

  const [query, setQuery] = useState("");
  const [ministry, setMinistry] = useState("all");
  const [status, setStatus] = useState("all");
  const [region, setRegion] = useState("all");
  const [sort, setSort] = useState({ key: "id", dir: "asc" });

  // Load meta once
  useEffect(() => {
    fetchMinistries().then(setMinistries).catch(() => setMinistries([]));
    fetchRegions().then(setRegions).catch(() => setRegions([]));
  }, []);

  // Force the ministry filter when in ministry role
  useEffect(() => {
    if (!isPresidential) setMinistry(activeMinistry);
    else setMinistry("all");
  }, [isPresidential, activeMinistry]);

  useEffect(() => {
    const params = {};
    if (ministry !== "all") params.ministry = ministry;
    if (status !== "all") params.status = status;
    if (region !== "all") params.region = region;
    if (query.trim()) params.q = query.trim();
    fetchDirectives(params).then(setRows);
  }, [ministry, status, region, query]);

  const sorted = useMemo(() => {
    const copy = [...rows];
    copy.sort((a, b) => {
      const av = a[sort.key];
      const bv = b[sort.key];
      if (av == null) return 1;
      if (bv == null) return -1;
      if (typeof av === "number" && typeof bv === "number") {
        return sort.dir === "asc" ? av - bv : bv - av;
      }
      return sort.dir === "asc"
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
    return copy;
  }, [rows, sort]);

  const toggleSort = (key) => {
    setSort((s) => {
      if (s.key !== key) return { key, dir: "asc" };
      return { key, dir: s.dir === "asc" ? "desc" : "asc" };
    });
  };

  return (
    <div className="max-w-[1400px] mx-auto px-6 py-6 nx-fade-in">
      <div className="mb-5">
        <span className="mono nx-eyebrow">Directive Registry</span>
        <h1
          className="text-[26px] font-semibold tracking-tight mt-1"
          style={{ color: "var(--nexus-text)" }}
        >
          All Directives
        </h1>
        <p
          className="text-[13.5px] mt-1"
          style={{ color: "var(--nexus-text-muted)" }}
        >
          Filter and sort the full register. {rows.length} record
          {rows.length === 1 ? "" : "s"} shown.
        </p>
      </div>

      {/* Filters */}
      <div className="nx-card p-4 mb-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="md:col-span-1 relative">
            <label className="nx-label">Search</label>
            <div className="relative">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2"
                color="#8E9196"
              />
              <input
                className="nx-input pl-8"
                placeholder="Search titles, ID, ministry…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                data-testid="directives-search-input"
              />
            </div>
          </div>
          <div>
            <label className="nx-label">Ministry</label>
            <select
              className="nx-input"
              value={ministry}
              onChange={(e) => setMinistry(e.target.value)}
              disabled={!isPresidential}
              data-testid="filter-ministry"
            >
              <option value="all">All ministries</option>
              {ministries.map((m) => (
                <option key={m.name} value={m.name}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="nx-label">Status</label>
            <select
              className="nx-input"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              data-testid="filter-status"
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s === "all" ? "All statuses" : s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="nx-label">Region</label>
            <select
              className="nx-input"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              data-testid="filter-region"
            >
              <option value="all">All regions</option>
              {regions.map((r) => (
                <option key={r.name} value={r.name}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="nx-card overflow-hidden">
        <div className="overflow-x-auto">
          <table
            className="w-full text-[13px]"
            data-testid="directives-table"
          >
            <thead>
              <tr
                style={{
                  background: "#F7F5F1",
                  borderBottom: "1px solid var(--nexus-border)",
                }}
              >
                <Th onClick={() => toggleSort("id")} sort={sort} k="id">
                  ID
                </Th>
                <Th onClick={() => toggleSort("title")} sort={sort} k="title">
                  Directive
                </Th>
                <Th onClick={() => toggleSort("ministry")} sort={sort} k="ministry">
                  Ministry
                </Th>
                <Th onClick={() => toggleSort("region")} sort={sort} k="region">
                  Region
                </Th>
                <Th onClick={() => toggleSort("status")} sort={sort} k="status">
                  Status
                </Th>
                <Th
                  onClick={() => toggleSort("completion")}
                  sort={sort}
                  k="completion"
                  align="right"
                >
                  Progress
                </Th>
                <Th
                  onClick={() => toggleSort("last_update")}
                  sort={sort}
                  k="last_update"
                >
                  Updated
                </Th>
              </tr>
            </thead>
            <tbody>
              {sorted.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="text-center py-10 text-[13px]"
                    style={{ color: "var(--nexus-text-muted)" }}
                  >
                    No directives match the current filters.
                  </td>
                </tr>
              )}
              {sorted.map((d) => (
                <tr
                  key={d.id}
                  className="hover:bg-[#FBFAF7] cursor-pointer"
                  style={{ borderBottom: "1px solid #F0EEE9" }}
                  onClick={() => setSelected(d)}
                  data-testid={`directive-row-${d.id}`}
                >
                  <td className="px-4 py-3 mono text-[12px]"
                      style={{ color: "var(--nexus-text-muted)" }}>
                    {d.id}
                  </td>
                  <td className="px-4 py-3">
                    <div
                      className="font-medium"
                      style={{ color: "var(--nexus-text)" }}
                    >
                      {d.title}
                    </div>
                    <div
                      className="text-[11.5px]"
                      style={{ color: "var(--nexus-text-muted)" }}
                    >
                      {d.sector}
                    </div>
                  </td>
                  <td className="px-4 py-3" style={{ color: "var(--nexus-text)" }}>
                    {d.ministry}
                  </td>
                  <td className="px-4 py-3" style={{ color: "var(--nexus-text-muted)" }}>
                    {d.region}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={d.status} size="sm" />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 justify-end">
                      <div
                        className="h-1.5 w-24 rounded-full overflow-hidden"
                        style={{ background: "#EFEDE7" }}
                      >
                        <div
                          style={{
                            width: `${d.completion}%`,
                            background: "var(--nexus-primary)",
                            height: "100%",
                          }}
                        />
                      </div>
                      <span
                        className="mono text-[12.5px] font-medium"
                        style={{ color: "var(--nexus-text)" }}
                      >
                        {d.completion}%
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 mono text-[11.5px]"
                      style={{ color: "var(--nexus-text-muted)" }}>
                    {d.last_update}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-in side panel over the table */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex justify-end nx-fade-in"
          style={{ background: "rgba(28,31,34,0.25)" }}
          onClick={() => setSelected(null)}
        >
          <div
            className="h-full w-full max-w-[440px] bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            <DirectiveSidePanel
              directive={selected}
              onClose={() => setSelected(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function Th({ children, onClick, sort, k, align = "left" }) {
  const active = sort.key === k;
  return (
    <th
      onClick={onClick}
      className="px-4 py-3 select-none cursor-pointer"
      style={{
        fontSize: "10.5px",
        fontWeight: 600,
        color: "var(--nexus-text-muted)",
        textTransform: "uppercase",
        letterSpacing: "0.7px",
        textAlign: align,
      }}
      data-testid={`th-${k}`}
    >
      <span className="inline-flex items-center gap-1">
        {children}
        {active ? (
          sort.dir === "asc" ? (
            <ArrowUp size={11} />
          ) : (
            <ArrowDown size={11} />
          )
        ) : (
          <ArrowUpDown size={11} opacity={0.4} />
        )}
      </span>
    </th>
  );
}
