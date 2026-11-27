import React, { useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Bell,
  Box,
  Check,
  CircleHelp,
  Home,
  Lightbulb,
  LineChart,
  RefreshCw,
  Thermometer,
  Waves,
} from "./icons";
import { useProcess } from "../context/ProcessContext";

export function Card({ children, className = "" }) {
  return <section className={`card ${className}`}>{children}</section>;
}
export function PageHeading({ title, subtitle, actions }) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {actions}
    </div>
  );
}
export function StatusPill({ status }) {
  const cls =
    status === "Normal"
      ? "normal"
      : status === "High" || status === "Warning"
        ? "warning"
        : status === "Alert"
          ? "alert"
          : "info";
  return (
    <span className={`status-pill ${cls}`}>
      <span className="status-dot" />
      {status}
    </span>
  );
}
export function Severity({ severity }) {
  const Icon = severity === "Info" ? CircleHelp : AlertTriangle;
  return (
    <span className={`severity ${severity.toLowerCase()}`}>
      <Icon size={15} />
      {severity}
    </span>
  );
}

export function Header({ onMenu, search, setSearch }) {
  const {
    state,
    status,
    datasetSource,
    mode,
    playing,
    togglePlaying,
    setMode,
    ageSeconds,
    soundReady,
    soundPreferred,
    muted,
    enableAlarmSound,
    toggleMute,
  } = useProcess();
  const soundLabel = soundReady
    ? muted
      ? "Sound off"
      : "Sound on"
    : soundPreferred
      ? "Resume sound"
      : "Enable sound";
  return (
    <header className="topbar">
      <button className="mobile-toggle" onClick={onMenu}>
        ☰
      </button>
      <div className="top-search">
        <span>⌕</span>
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search parameters..."
        />
      </div>
      <div className="top-status">
        <span
          className={`condition ${status === "Attention" || status === "Critical" ? "condition-alert" : ""}`}
        >
          <span className="condition-check">
            <Check size={12} />
          </span>
          {status}
        </span>
        <span className="header-divider" />
        <span className="last-update">
          <span>◷</span>
          <span>
            Last Update
            <br />
            <b>{new Date(state.timestamp).toLocaleTimeString()}</b>
          </span>
        </span>
        <span className="header-divider" />
        <span className="source">
          <span>▣</span>
          <span>
            Data Source
            <br />
            <b>
              {mode === "replay"
                ? "Replay Dataset"
                : datasetSource.title.slice(0, 24)}
            </b>
          </span>
        </span>
        <button className="stream-control" onClick={togglePlaying}>
          {playing ? "Pause" : "Resume"}
        </button>
        <button
          className="mode-control"
          onClick={() => setMode(mode === "replay" ? "live" : "replay")}
        >
          {mode === "replay" ? "Replay" : "Live"}
        </button>
        <button
          className={`sound-control ${soundReady && !muted ? "sound-on" : ""}`}
          title={
            soundReady
              ? muted
                ? "Unmute alarm sound"
                : "Mute alarm sound"
              : "Resume alarm sound"
          }
          onClick={soundReady ? toggleMute : enableAlarmSound}
        >
          {soundLabel}
        </button>
        <div className="avatar">AA</div>
      </div>
      <span className="data-age">
        {ageSeconds < 4 ? "Fresh" : `${ageSeconds}s old`}
      </span>
    </header>
  );
}

export function Sidebar({ page, setPage, collapsed = false, setCollapsed }) {
  const items = [
    ["dashboard", Home, "Dashboard"],
    ["data", LineChart, "Process Data"],
    ["model", Box, "Digital Twin Model"],
    ["trends", Activity, "Trends & Analytics"],
    ["alarms", Bell, "Alarms & Events"],
    ["recommendations", Lightbulb, "Recommendations"],
  ];
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">
          <Activity size={36} />
        </div>
        <div className="brand-copy">
          <div className="brand-name">DistillTwin</div>
          <div className="brand-sub">Digital-Twin Prototype</div>
        </div>
        {setCollapsed && (
          <button
            className="sidebar-toggle"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => setCollapsed((value) => !value)}
          >
            {collapsed ? "»" : "«"}
          </button>
        )}
      </div>
      <nav className="side-nav">
        {items.map(([id, Icon, label]) => (
          <button
            key={id}
            className={page === id ? "active" : ""}
            title={collapsed ? label : undefined}
            onClick={() => setPage(id)}
          >
            <Icon size={20} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="online">
          <span className="online-dot" />
          <span>System Online</span>
        </div>
        <div className="updated-copy">
          <div className="updated-label">Development connection</div>
          <div className="updated-time">Read-only plant stream</div>
        </div>
      </div>
    </aside>
  );
}

export function Sparkline({ alert = false }) {
  const points = alert
    ? "0,38 8,31 16,34 24,24 32,27 40,21 48,30 56,20 64,25 72,16 80,21 88,8 96,13 104,6 112,17 120,10 128,16 136,5 144,10"
    : "0,35 8,34 16,32 24,34 32,29 40,31 48,27 56,29 64,24 72,26 80,23 88,24 96,20 104,22 112,17 120,20 128,13 136,17 144,10";
  return (
    <svg
      className={`sparkline ${alert ? "alert-line" : ""}`}
      viewBox="0 0 144 42"
      preserveAspectRatio="none"
    >
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
export function MetricCard({ metric }) {
  const Icon = metric.icon;
  return (
    <Card className="metric-card">
      <div className={`metric-icon ${metric.color}`}>
        <Icon size={25} />
      </div>
      <div className="metric-content">
        <div className="metric-label">{metric.label}</div>
        <div className="metric-value">
          {metric.value} <small>{metric.unit}</small>
        </div>
        <div className="metric-range">
          <span className={metric.status === "High" ? "range-warning" : ""}>
            <Check size={13} />
          </span>
          {metric.status === "High" ? "Normal Range: " : ""}
          {metric.range}
        </div>
        <Sparkline alert={metric.status === "High"} />
      </div>
      {metric.status === "High" && (
        <AlertTriangle className="metric-alert" size={19} />
      )}
    </Card>
  );
}

function scale(value, min, max, height = 180) {
  return height - ((value - min) / (max - min || 1)) * height;
}
export function Chart({ variable = "bottomTemp", onPointClick }) {
  const { history } = useProcess();
  const [selected, setSelected] = useState(null);
  const series = useMemo(() => history.slice(-60), [history]);
  const definitions = {
    pressure: {
      label: "Column Pressure",
      color: "#2678ef",
      min: 1.7,
      max: 2.0,
      unit: "bar",
    },
    topTemp: {
      label: "Top Temperature",
      color: "#f24b42",
      min: 70,
      max: 90,
      unit: "°C",
    },
    bottomTemp: {
      label: "Bottom Temperature",
      color: "#22ad54",
      min: 295,
      max: 325,
      unit: "°C",
    },
    refluxRatio: {
      label: "Reflux Ratio",
      color: "#864bea",
      min: 1.1,
      max: 1.6,
      unit: "",
    },
  };
  const active = definitions[variable] || definitions.bottomTemp;
  const path = series
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"} ${(index / Math.max(series.length - 1, 1)) * 500} ${scale(point[variable] ?? 0, active.min, active.max)}`,
    )
    .join(" ");
  const clickPoint = (point, index) => {
    const detail = {
      timestamp: point.timestamp,
      value: point[variable],
      variable: active.label,
      unit: active.unit,
    };
    setSelected(detail);
    onPointClick?.(detail);
  };
  return (
    <div className="chart-wrap">
      <div className="legend">
        <span>
          <i style={{ background: active.color }} />
          {active.label}
        </span>
        <span className="chart-hint">Click a point for details</span>
      </div>
      <div className="chart-area">
        <div className="y-axis left">
          <span>{active.max}</span>
          <span>{Math.round((active.max + active.min) / 2)}</span>
          <span>{active.min}</span>
        </div>
        <svg
          className="line-chart"
          viewBox="0 0 500 180"
          preserveAspectRatio="none"
        >
          <g className="grid-lines">
            {[20, 60, 100, 140, 180].map((y) => (
              <line key={y} x1="0" y1={y} x2="500" y2={y} />
            ))}
            {[0, 100, 200, 300, 400, 500].map((x) => (
              <line key={x} x1={x} y1="0" x2={x} y2="180" />
            ))}
          </g>
          <path
            d={path}
            fill="none"
            stroke={active.color}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          {series.map((point, index) => (
            <circle
              key={`${point.timestamp}-${index}`}
              cx={(index / Math.max(series.length - 1, 1)) * 500}
              cy={scale(point[variable] ?? 0, active.min, active.max)}
              r="3.5"
              fill={active.color}
              onClick={() => clickPoint(point, index)}
            />
          ))}
        </svg>
      </div>
      <div className="x-axis">
        <span>oldest</span>
        <span>now</span>
      </div>
      {selected && (
        <button className="chart-detail" onClick={() => setSelected(null)}>
          <b>{selected.variable}</b> {Number(selected.value).toFixed(2)}{" "}
          {selected.unit}
          <span>{new Date(selected.timestamp).toLocaleTimeString()}</span>
        </button>
      )}
    </div>
  );
}

export function ProcessDiagram() {
  const { current, activeAlarms } = useProcess();
  const alarmed = activeAlarms.some((alarm) => alarm.tagKey === "bottomTemp");
  return (
    <div className="diagram">
      <svg
        className="process-pipes"
        viewBox="0 0 550 450"
        preserveAspectRatio="none"
        aria-label="Process flow connections"
      >
        <defs>
          <marker
            id="pipe-arrow-blue"
            markerWidth="8"
            markerHeight="8"
            refX="7"
            refY="4"
            orient="auto"
          >
            <path d="M0,0 L8,4 L0,8 z" fill="#2678ef" />
          </marker>
          <marker
            id="pipe-arrow-red"
            markerWidth="8"
            markerHeight="8"
            refX="7"
            refY="4"
            orient="auto"
          >
            <path d="M0,0 L8,4 L0,8 z" fill="#ef4b47" />
          </marker>
        </defs>
        <path
          className="pipe pipe-blue"
          d="M138 206 H187"
          markerEnd="url(#pipe-arrow-blue)"
        />
        <path className="pipe pipe-blue" d="M230 78 V44 H302" />
        <path
          className="pipe pipe-blue"
          d="M390 44 H426"
          markerEnd="url(#pipe-arrow-blue)"
        />
        <path className="pipe pipe-blue" d="M346 44 V162 H408 V188" />
        <path
          className="pipe pipe-blue"
          d="M408 188 H426"
          markerEnd="url(#pipe-arrow-blue)"
        />
        <path className="pipe pipe-blue" d="M390 188 V218 H408 V228" />
        <path className="pipe pipe-red" d="M230 375 V410 H302" />
        <path
          className="pipe pipe-red"
          d="M390 410 H426"
          markerEnd="url(#pipe-arrow-red)"
        />
        <path
          className="pipe pipe-red"
          d="M187 410 H155"
          markerEnd="url(#pipe-arrow-red)"
        />
      </svg>
      <div className="feed-node">
        <b>Feed</b>
        <strong>{current.feedFlow.toFixed(1)} m³/h</strong>
        <span>265.0 °C</span>
        <small>Comp.: Blend</small>
      </div>
      <div className={`column ${alarmed ? "equipment-alarm" : ""}`}>
        <div className="column-cap" />
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <div key={i} className="tray" />
        ))}
        <div className="column-base" />
      </div>
      <div className="temp-labels">
        {[
          ["T1", current.topTemp],
          ["T5", 110.2],
          ["T10", 152.6],
          ["T15", 198.3],
          ["T20", 245.7],
          ["T25", current.bottomTemp],
        ].map(([a, b]) => (
          <div key={a}>
            <span>{a}</span>
            <b>{Number(b).toFixed(1)} °C</b>
          </div>
        ))}
      </div>
      <div className="condenser">
        <span>Condenser</span>
        <div className="equipment horizontal" />
      </div>
      <div className="reflux-node">
        <b>Reflux</b>
        <strong>{current.refluxFlow.toFixed(1)} m³/h</strong>
        <span>(Ratio: {current.refluxRatio.toFixed(2)})</span>
      </div>
      <div className="distillate-node">
        <b>Distillate</b>
        <strong>{current.distillateFlow.toFixed(1)} m³/h</strong>
        <span>{current.distillatePurity.toFixed(1)} % Purity</span>
      </div>
      <div className="reboiler">
        <div className="equipment horizontal" />
        <span>Reboiler</span>
      </div>
      <div className="bottom-node">
        <b>Bottom Product</b>
        <strong>180.4 m³/h</strong>
        <span>{current.bottomPurity.toFixed(1)} % Purity</span>
      </div>
      <div className="duty-node">
        <b>Reboiler Duty</b>
        <strong>{current.reboilerDuty.toFixed(1)} MW</strong>
      </div>
      <div className="flow-arrow feed-arrow">→</div>
      <div className="flow-arrow top-arrow">→</div>
      <div className="flow-arrow bottom-arrow">→</div>
    </div>
  );
}
