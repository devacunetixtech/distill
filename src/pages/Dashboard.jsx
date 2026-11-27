import React from "react";
import {
  Activity,
  AlertTriangle,
  Bell,
  Beaker,
  Check,
  ChevronRight,
  Gauge,
  Lightbulb,
  LineChart,
  Thermometer,
  Waves,
} from "../components/icons";
import {
  Card,
  Chart,
  MetricCard,
  PageHeading,
  ProcessDiagram,
} from "../components/ui";
import { useProcess } from "../context/ProcessContext";

const metricStyle = {
  pressure: [Gauge, "blue"],
  topTemp: [Thermometer, "red"],
  bottomTemp: [Thermometer, "red"],
  refluxRatio: [Waves, "blue"],
  distillatePurity: [Beaker, "teal"],
};
const labels = {
  pressure: "Column Pressure",
  topTemp: "Top Temperature",
  bottomTemp: "Bottom Temperature",
  refluxRatio: "Reflux Ratio",
  distillatePurity: "Product Purity (Distillate)",
};
export default function Dashboard({ setPage }) {
  const { current, rows, events, testAlarmSound, simulateTemperatureSpike } =
    useProcess();
  const keys = [
    "pressure",
    "topTemp",
    "bottomTemp",
    "refluxRatio",
    "distillatePurity",
  ];
  const operatingStatus =
    current.bottomTemp > 320
      ? "Critical"
      : current.bottomTemp > 315
        ? "Attention"
        : "Within Limits";
  return (
    <div className="dashboard-page">
      <PageHeading
        title="Distillation Column: Real-Time Monitoring"
        subtitle="Digital-Twin Prototype for Process Monitoring"
        actions={
          <button
            className="test-spike-btn"
            onClick={() => {
              testAlarmSound();
              simulateTemperatureSpike();
            }}
          >
            Test temperature spike + sound
          </button>
        }
      />
      <div className="dashboard-grid">
        <Card className="process-card">
          <div className="card-title">
            <Activity size={19} />
            Process Overview
          </div>
          <ProcessDiagram />
        </Card>
        <div className="metrics-grid">
          {keys.map((key) => {
            const tag = rows.find((row) => row.key === key);
            const [Icon, color] = metricStyle[key];
            return (
              <MetricCard
                key={key}
                metric={{
                  key,
                  label: labels[key],
                  value: current[key],
                  unit: tag?.unit,
                  range:
                    tag?.range || (key === "refluxRatio" ? "1.20 – 1.50" : ""),
                  icon: Icon,
                  color,
                  status: tag?.status || "Normal",
                }}
              />
            );
          })}
          <Card className="metric-card status-card">
            <div
              className={`metric-icon ${operatingStatus === "Within Limits" ? "green" : "red"}`}
            >
              <Check size={25} />
            </div>
            <div>
              <div className="metric-label">Parameters Status</div>
              <div
                className={`status-big ${operatingStatus === "Within Limits" ? "" : operatingStatus.toLowerCase()}`}
              >
                {operatingStatus}
              </div>
            </div>
          </Card>
        </div>
      </div>
      <div className="lower-grid">
        <Card className="trend-card">
          <div className="section-head">
            <div className="card-title">
              <LineChart size={19} />
              Process Trends (Live)
            </div>
            <span className="live-label">
              <span className="online-dot" />
              updating
            </span>
          </div>
          <Chart />
        </Card>
        <Card className="events-card">
          <div className="section-head">
            <div className="card-title">
              <Bell size={18} />
              Recent Alarms & Events
            </div>
            <button className="link-btn" onClick={() => setPage("alarms")}>
              View All <ChevronRight size={15} />
            </button>
          </div>
          <table className="events-table compact">
            <thead>
              <tr>
                <th>Time</th>
                <th>Severity</th>
                <th>Parameter</th>
                <th>Message</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event.id}>
                  <td>{event.time}</td>
                  <td>
                    <span
                      className={`severity ${event.severity.toLowerCase()}`}
                    >
                      <AlertTriangle size={15} />
                      {event.severity}
                    </span>
                  </td>
                  <td>{event.parameter}</td>
                  <td>{event.message}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <Card className="advisory-card">
          <div className="card-title">
            <Lightbulb size={18} />
            Advisory Recommendation
          </div>
          <h3>
            Bottom Temperature is
            <br />
            above the expected range.
          </h3>
          <div className="advisory-label">Possible Causes:</div>
          <ul>
            <li>Excessive reboiler duty</li>
            <li>Reduced feed flow</li>
            <li>Change in feed composition</li>
          </ul>
          <div className="advisory-label">Recommended Actions:</div>
          <div className="recommend-line">
            <Check size={14} />
            Check reboiler duty
          </div>
          <div className="recommend-line">
            <Check size={14} />
            Verify feed conditions
          </div>
          <div className="recommend-line">
            <Check size={14} />
            Monitor trend for persistence
          </div>
        </Card>
      </div>
    </div>
  );
}
