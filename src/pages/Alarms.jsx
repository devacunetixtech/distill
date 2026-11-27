import React, { useState } from "react";
import { AlertTriangle, SlidersHorizontal } from "../components/icons";
import { Card, PageHeading, Severity } from "../components/ui";
import { useProcess } from "../context/ProcessContext";
export default function Alarms({ setPage }) {
  const { events, alarms, acknowledgeAlarm } = useProcess();
  const [filter, setFilter] = useState("all");
  const rows = events.filter(
    (event) =>
      filter === "all" ||
      (filter === "active" &&
        alarms.some(
          (alarm) => alarm.id === event.id && alarm.state !== "recovered",
        )) ||
      event.severity.toLowerCase() === filter,
  );
  return (
    <>
      <PageHeading
        title="Alarms & Events"
        subtitle="Recent Alerts and Events"
        actions={<button className="link-btn">Live event log →</button>}
      />
      <Card className="table-card alarms-table">
        <div className="filter-row">
          <div className="filter-tabs">
            {[
              ["all", "All"],
              ["active", "Active"],
              ["warning", "Warnings"],
              ["info", "Info"],
            ].map(([value, label]) => (
              <button
                key={value}
                className={filter === value ? "active" : ""}
                onClick={() => setFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>
          <button className="outline-btn">
            <SlidersHorizontal size={15} />
            Filter
          </button>
        </div>
        <table className="events-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Severity</th>
              <th>Parameter</th>
              <th>Message</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((event) => {
              const alarm = alarms.find((item) => item.id === event.id);
              return (
                <tr key={event.id}>
                  <td>{event.time}</td>
                  <td>
                    <Severity severity={event.severity} />
                  </td>
                  <td>{event.parameter}</td>
                  <td>
                    {event.message}
                    {alarm?.state === "acknowledged" && (
                      <span className="ack-label">Acknowledged</span>
                    )}
                  </td>
                  <td>
                    {alarm && alarm.state === "active" ? (
                      <button
                        className="view-btn"
                        onClick={() => acknowledgeAlarm(alarm.id)}
                      >
                        Acknowledge
                      </button>
                    ) : (
                      <button
                        className="view-btn"
                        onClick={() => setPage("recommendations")}
                      >
                        View
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </>
  );
}
