import React from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { RoleProvider } from "./lib/roleContext";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import Directives from "./pages/Directives";
import Analytics from "./pages/Analytics";

function App() {
  return (
    <div className="App">
      <RoleProvider>
        <BrowserRouter>
          <Header />
          <main>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/directives" element={<Directives />} />
              <Route path="/analytics" element={<Analytics />} />
            </Routes>
          </main>
          <footer
            className="max-w-[1400px] mx-auto px-6 py-8 text-[11px] mono"
            style={{ color: "var(--nexus-text-soft)" }}
          >
            APEX NEXUS · Institutional demo · Republic of Uganda · NDP&nbsp;III
          </footer>
        </BrowserRouter>
      </RoleProvider>
    </div>
  );
}

export default App;
