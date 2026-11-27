import React from "react";
import { AlertTriangle, Bell, Check } from "./icons";
import { useProcess } from "../context/ProcessContext";

export default function CriticalModal() {
  const {
    criticalActive,
    criticalSilenced,
    current,
    stopCriticalAlarm,
    activeAlarms,
  } = useProcess();
  if (!criticalActive) return null;
  const alarm = activeAlarms.find((item) => item.severity === "Alert");
  return (
    <div
      className="critical-backdrop"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="critical-title"
    >
      <div className="critical-modal">
        <div className="critical-icon">
          <AlertTriangle size={27} />
        </div>
        <div className="critical-kicker">
          <Bell size={14} />
          CRITICAL ALARM
        </div>
        <h2 id="critical-title">CRITICAL</h2>
        <p className="critical-message">
          {alarm?.parameter || "Process temperature"} is above the critical
          limit.
        </p>
        <div className="critical-reading">
          <span>Current reading</span>
          <strong>{current.bottomTemp.toFixed(1)} °C</strong>
          <small>Expected range: 300–315 °C</small>
        </div>
        <div className="critical-actions">
          <button className="critical-stop" onClick={stopCriticalAlarm}>
            {criticalSilenced ? <Check size={15} /> : <Bell size={15} />}
            {criticalSilenced ? "Alarm silenced" : "Stop alarm sound"}
          </button>
          <span className="critical-note">
            The modal closes when the process recovers.
          </span>
        </div>
      </div>
    </div>
  );
}
