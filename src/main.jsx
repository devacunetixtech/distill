import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { ProcessProvider } from "./context/ProcessContext";
import { Header, Sidebar } from "./components/ui";
import Dashboard from "./pages/Dashboard";
import ProcessData from "./pages/ProcessData";
import Model from "./pages/Model";
import Trends from "./pages/Trends";
import Alarms from "./pages/Alarms";
import Recommendations from "./pages/Recommendations";
import CriticalModal from "./components/CriticalModal";
import "./styles.css";

function App() {
  const [page, setPage] = useState("dashboard");
  const [range, setRange] = useState("6h");
  const [search, setSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const content = {
    dashboard: <Dashboard setPage={setPage} />,
    data: <ProcessData search={search} />,
    model: <Model />,
    trends: <Trends range={range} setRange={setRange} />,
    alarms: <Alarms setPage={setPage} />,
    recommendations: <Recommendations />,
  }[page];
  return (
    <div className={`app-shell ${sidebarCollapsed ? "sidebar-collapsed" : ""}`}>
      <Sidebar
        page={page}
        setPage={setPage}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
      />
      <main className="main-area">
        <Header
          search={search}
          setSearch={setSearch}
          onMenu={() => setMobileOpen((value) => !value)}
        />
        <div className="page-wrap">{content}</div>
      </main>
      {mobileOpen && (
        <div className="mobile-menu" onClick={() => setMobileOpen(false)}>
          <div
            className="mobile-menu-card"
            onClick={(event) => event.stopPropagation()}
          >
            <Sidebar
              page={page}
              setPage={(next) => {
                setPage(next);
                setMobileOpen(false);
              }}
            />
          </div>
        </div>
      )}
      <CriticalModal />
    </div>
  );
}

createRoot(document.getElementById("root")).render(
  <ProcessProvider>
    <App />
  </ProcessProvider>,
);
