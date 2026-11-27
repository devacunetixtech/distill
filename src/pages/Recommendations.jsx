import React from "react";
import { AlertTriangle, Check, LineChart } from "../components/icons";
import { Card, Chart, PageHeading } from "../components/ui";
import { useProcess } from "../context/ProcessContext";
export default function Recommendations() {
  const { current, activeAlarms, acknowledgeAlarm } = useProcess();
  const alarm = activeAlarms.find((item) => item.tagKey === "bottomTemp");
  return (
    <>
      <PageHeading
        title="Recommendations"
        subtitle="Analysis and Suggested Actions"
      />
      <div className="recommendation-layout">
        <Card className="deviation-card">
          <div className="deviation-title">
            <AlertTriangle size={25} />
            <div>
              <h2>Deviation Detected: Bottom Temperature</h2>
              <p>
                {alarm?.state === "acknowledged"
                  ? "Acknowledged · monitoring continues"
                  : "Active alarm · Warning"}
              </p>
            </div>
          </div>
          <div className="deviation-details">
            <div>
              <span>Observed Value:</span>
              <b>{current.bottomTemp.toFixed(1)} °C</b>
            </div>
            <div>
              <span>Expected Range:</span>
              <b>300 – 315 °C</b>
            </div>
            <div>
              <span>Deviation:</span>
              <b className="red-text">
                +{Math.max(0, current.bottomTemp - 315).toFixed(1)} °C
              </b>
            </div>
          </div>
          <div className="source-note">
            {alarm
              ? `Triggered at ${new Date(alarm.timestamp).toLocaleTimeString()} · Rule BTEMP-HIGH-01`
              : "No active bottom-temperature alarm"}
          </div>
        </Card>
        <Card>
          <div className="card-title">Possible Causes</div>
          <ul className="cause-list">
            <li>Excessive reboiler duty</li>
            <li>Reduced feed flow</li>
            <li>Change in feed composition</li>
          </ul>
        </Card>
        <Card>
          <div className="card-title">Recommended Actions</div>
          <div className="action-list">
            <div>
              <Check size={15} />
              Check reboiler duty
            </div>
            <div>
              <Check size={15} />
              Verify feed conditions
            </div>
            <div>
              <Check size={15} />
              Monitor trend for persistence
            </div>
          </div>
          <button
            className="primary-btn"
            disabled={!alarm || alarm.state === "acknowledged"}
            onClick={() => alarm && acknowledgeAlarm(alarm.id)}
          >
            {alarm?.state === "acknowledged"
              ? "Recommendation acknowledged"
              : "Acknowledge recommendation"}
          </button>
        </Card>
      </div>
      <Card className="recommendation-trend">
        <div className="section-head">
          <div className="card-title">
            <LineChart size={18} />
            Evidence: bottom-temperature trend
          </div>
          <span className="muted">Live development stream</span>
        </div>
        <Chart variable="bottomTemp" />
      </Card>
    </>
  );
}
