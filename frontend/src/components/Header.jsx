import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { LayoutDashboard, ListChecks, PieChart, ChevronDown } from "lucide-react";
import { useRole } from "../lib/roleContext";
import { fetchMinistries } from "../lib/api";

/**
 * Top navigation bar — logo, page links, role toggle.
 */
export default function Header() {
  const { role, setRole, ministry, setMinistry, isPresidential } = useRole();
  const [ministries, setMinistries] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    fetchMinistries().then(setMinistries).catch(() => setMinistries([]));
  }, []);

  useEffect(() => setMenuOpen(false), [location]);

  return (
    <header
      className="sticky top-0 z-40"
      style={{
        background: "var(--nexus-surface)",
        borderBottom: "1px solid var(--nexus-border)",
      }}
    >
      <div className="max-w-[1400px] mx-auto px-6 h-[64px] flex items-center justify-between gap-6">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5" data-testid="brand-link">
          <div
            className="w-8 h-8 rounded-md flex items-center justify-center"
            style={{ background: "var(--nexus-primary)" }}
          >
            <div
              className="w-3.5 h-3.5 rounded-sm"
              style={{ background: "var(--nexus-accent)" }}
            />
          </div>
          <div className="leading-tight">
            <div
              className="text-[15px] font-semibold tracking-tight"
              style={{ color: "var(--nexus-text)" }}
            >
              APEX <span style={{ color: "var(--nexus-primary)" }}>NEXUS</span>
            </div>
            <div
              className="mono text-[9.5px] uppercase tracking-[1.2px]"
              style={{ color: "var(--nexus-text-muted)" }}
            >
              Presidential Directives · NDP III
            </div>
          </div>
        </Link>

        {/* Nav */}
        <nav className="hidden md:flex items-center gap-1">
          <NavItem to="/" icon={<LayoutDashboard size={14} />} label="Dashboard" />
          <NavItem to="/directives" icon={<ListChecks size={14} />} label="Directives" />
          <NavItem to="/analytics" icon={<PieChart size={14} />} label="Analytics" />
        </nav>

        {/* Role toggle */}
        <div className="flex items-center gap-3">
          <div
            className="hidden lg:flex items-center rounded-full p-1"
            style={{ background: "#F1EFEB", border: "1px solid var(--nexus-border)" }}
            data-testid="role-toggle"
          >
            <ToggleBtn
              active={isPresidential}
              onClick={() => setRole("presidential")}
              testId="role-presidential-btn"
            >
              Presidential Office
            </ToggleBtn>
            <ToggleBtn
              active={!isPresidential}
              onClick={() => setRole("ministry")}
              testId="role-ministry-btn"
            >
              Ministry Officer
            </ToggleBtn>
          </div>

          {/* Ministry selector — only shown in Ministry Officer view */}
          {!isPresidential && (
            <div className="relative" data-testid="ministry-selector">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-[12.5px] font-medium"
                style={{
                  borderColor: "var(--nexus-border-strong)",
                  color: "var(--nexus-text)",
                  background: "var(--nexus-surface)",
                }}
                data-testid="ministry-selector-btn"
              >
                <span className="truncate max-w-[180px]">{ministry}</span>
                <ChevronDown size={14} />
              </button>
              {menuOpen && (
                <div
                  className="absolute right-0 top-[calc(100%+6px)] w-[280px] max-h-[360px] overflow-y-auto rounded-md nx-card z-50"
                  data-testid="ministry-selector-menu"
                >
                  {ministries.map((m) => (
                    <button
                      key={m.name}
                      onClick={() => {
                        setMinistry(m.name);
                        setMenuOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 text-[12.5px] hover:bg-[#F1EFEB] flex items-center justify-between"
                      data-testid={`ministry-option-${m.name.replace(/\s+/g, "-").toLowerCase()}`}
                    >
                      <span
                        style={{
                          color:
                            m.name === ministry
                              ? "var(--nexus-primary)"
                              : "var(--nexus-text)",
                          fontWeight: m.name === ministry ? 600 : 400,
                        }}
                      >
                        {m.name}
                      </span>
                      <span
                        className="mono text-[10.5px]"
                        style={{ color: "var(--nexus-text-muted)" }}
                      >
                        {m.directive_count}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

function NavItem({ to, icon, label }) {
  return (
    <NavLink
      to={to}
      end={to === "/"}
      className={({ isActive }) =>
        `flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[13px] font-medium transition-colors ${
          isActive
            ? "text-[#08786E] bg-[#E6F4F2]"
            : "text-[#4B4E52] hover:bg-[#F1EFEB]"
        }`
      }
      data-testid={`nav-${label.toLowerCase()}`}
    >
      {icon}
      {label}
    </NavLink>
  );
}

function ToggleBtn({ active, onClick, children, testId }) {
  return (
    <button
      onClick={onClick}
      className="px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-colors"
      style={{
        background: active ? "var(--nexus-primary)" : "transparent",
        color: active ? "#fff" : "var(--nexus-text-muted)",
      }}
      data-testid={testId}
    >
      {children}
    </button>
  );
}
