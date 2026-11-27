import React from "react";
import { Box, CircleHelp, Clock3, RefreshCw } from "../components/icons";
import { Card, PageHeading, ProcessDiagram } from "../components/ui";
import { useProcess } from "../context/ProcessContext";
export default function Model() {
  const { datasetSource, state } = useProcess();
  return (
    <>
      <PageHeading
        title="Digital Twin Model"
        subtitle="Model Status and Overview"
      />
      <div className="model-status-grid">
        <Card>
          <div className="model-status-icon blue">
            <Box size={23} />
          </div>
          <div>
            <div className="muted">Model Status</div>
            <strong className="green-text">● Active</strong>
          </div>
        </Card>
        <Card>
          <div className="model-status-icon cyan">
            <RefreshCw size={23} />
          </div>
          <div>
            <div className="muted">Data Sync</div>
            <strong className="green-text">● Up to Date</strong>
          </div>
        </Card>
        <Card>
          <div className="model-status-icon purple">
            <Clock3 size={23} />
          </div>
          <div>
            <div className="muted">Last Update</div>
            <strong>{new Date(state.timestamp).toLocaleTimeString()}</strong>
          </div>
        </Card>
      </div>
      <div className="model-grid">
        <Card className="model-visual">
          <div className="card-title">
            <Box size={18} />
            Virtual Column Representation
          </div>
          <ProcessDiagram />
        </Card>
        <Card className="model-info">
          <div className="card-title">Model Information</div>
          <dl>
            <dt>Model Type</dt>
            <dd>First-Principles / Hybrid</dd>
            <dt>Operating Mode</dt>
            <dd>Continuous</dd>
            <dt>Validated Against</dt>
            <dd>{datasetSource.title}</dd>
            <dt>Dataset Version</dt>
            <dd>{datasetSource.version}</dd>
            <dt>Accuracy</dt>
            <dd>&gt; 95% (target)</dd>
          </dl>
          <div className="info-callout">
            <CircleHelp size={16} />
            The model is reading a development stream. Source metadata is loaded
            from the published record.
          </div>
          {datasetSource.repository && (
            <a
              className="source-link"
              href={datasetSource.repository}
              target="_blank"
              rel="noreferrer"
            >
              View processing repository →
            </a>
          )}
        </Card>
      </div>
    </>
  );
}
