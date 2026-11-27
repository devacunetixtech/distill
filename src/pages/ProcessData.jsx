import React from "react";
import { Database, RefreshCw } from "../components/icons";
import { Card, PageHeading, StatusPill } from "../components/ui";
import { useProcess } from "../context/ProcessContext";
export default function ProcessData({ search }) {
  const { rows, reset } = useProcess();
  const filtered = rows.filter((row) =>
    row.label.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <>
      <PageHeading
        title="Process Data"
        subtitle="Live Process Measurements"
        actions={
          <div className="update-badge">
            <span>●</span>Live development stream
            <br />
            <b>{new Date().toLocaleTimeString()}</b>
          </div>
        }
      />
      <Card className="table-card">
        <div className="table-toolbar">
          <div className="card-title">
            <Database size={18} />
            Current measurements
          </div>
          <button className="outline-btn" onClick={reset}>
            <RefreshCw size={15} />
            Reset fixture
          </button>
        </div>
        <table>
          <thead>
            <tr>
              <th>Parameter</th>
              <th>Current Value</th>
              <th>Normal Range</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr key={row.key}>
                <td>{row.label}</td>
                <td className="value-cell">
                  {row.value} {row.unit}
                </td>
                <td>{row.range}</td>
                <td>
                  <StatusPill status={row.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
