import React, { createContext, useContext, useMemo, useState } from "react";

/**
 * Role toggle context — swaps between:
 *   - "presidential"  → all directives
 *   - "ministry"      → filtered to a single ministry (default: Ministry of Health)
 * No auth. Pure UI state.
 */
const RoleContext = createContext(null);

const DEFAULT_MINISTRY = "Ministry of Health";

export function RoleProvider({ children }) {
  const [role, setRole] = useState("presidential");
  const [ministry, setMinistry] = useState(DEFAULT_MINISTRY);

  const value = useMemo(
    () => ({
      role,
      setRole,
      ministry,
      setMinistry,
      isPresidential: role === "presidential",
      scopeLabel:
        role === "presidential" ? "Presidential Office" : "Ministry Officer",
    }),
    [role, ministry]
  );

  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
}

export const useRole = () => {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error("useRole must be used within RoleProvider");
  return ctx;
};
