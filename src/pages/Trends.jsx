import React, { useState } from "react";
import { LineChart, SlidersHorizontal } from "../components/icons";
import { Card, Chart, PageHeading } from "../components/ui";
import { useProcess } from "../context/ProcessContext";
export default function Trends({ range, setRange }) {
  const { history } = useProcess();
  const [variable, setVariable] = useState("bottomTemp");
  return (
    <>
      <PageHeading
        title="Trends & Analytics"
        subtitle="Process Trends and Performance"
        actions={
          <div className="range-tabs">
            {["1h", "6h", "12h", "24h"].map((r) => (
              <button
                key={r}
                className={range === r ? "active" : ""}
                onClick={() => setRange(r)}
              >
                {r}
              </button>
            ))}
            <select
              value={variable}
              onChange={(event) => setVariable(event.target.value)}
            >
              <option value="bottomTemp">Bottom temperature</option>
              <option value="topTemp">Top temperature</option>
              <option value="pressure">Column pressure</option>
              <option value="refluxRatio">Reflux ratio</option>
            </select>
          </div>
        }
      />
      <Card className="analytics-card">
        <div className="section-head">
          <div>
            <div className="card-title">
              <LineChart size={18} />
              Key Process Variables
            </div>
            <div className="muted">
              {history.length} historian samples · click a point to inspect
            </div>
          </div>
          <button className="outline-btn">
            <SlidersHorizontal size={15} />
            Configure
          </button>
        </div>
        <Chart variable={variable} />
      </Card>
      <div className="stat-grid">
        <SmallStat
          label="Average pressure"
          value="1.84 bar"
          meta="Within range"
        />
        <SmallStat
          label="Peak bottom temp."
          value="318.4 °C"
          meta="+3.4 °C above range"
          alert
        />
        <SmallStat
          label="Data completeness"
          value="99.7%"
          meta="Live values validated"
        />
      </div>
    </>
  );
}
function SmallStat({ label, value, meta, alert }) {
  return (
    <Card className="small-stat">
      <div className="muted">{label}</div>
      <strong className={alert ? "red-text" : ""}>{value}</strong>
      <span className={alert ? "red-text" : ""}>{meta}</span>
    </Card>
  );
}
