# DistillTwin — Product Brief, PRD and Workflow

**Document status:** Draft for alignment before implementation  
**Product:** Browser-based digital twin prototype for distillation-column monitoring  
**Primary evidence:** supplied dashboard mockups, research presentation, and JSON attachment

## 1. Product brief

DistillTwin is a browser-based, data-driven digital-twin prototype for monitoring a continuous distillation column. It replays published process measurements as a simulated real-time stream and presents the current operating state, process trends, model status, alarms, and operator-oriented recommendations in one workspace.

The product is intended for research demonstration and evaluation, not direct plant control. It should make process behaviour visible, identify values outside documented or configured operating ranges, preserve an auditable event history, and explain practical next actions.

### Core user promise

An operator or researcher can open the application, understand the column’s current state within seconds, inspect the evidence behind a deviation, and see a traceable recommendation without needing to interpret raw files manually.

### MVP surfaces

1. **Dashboard** — live operating overview, process diagram, KPI cards, six-hour trends, recent events, and advisory summary.
2. **Process Data** — tabular current measurements with units, normal ranges, and status.
3. **Digital Twin Model** — virtual process representation, model/data-sync status, and model metadata.
4. **Trends & Analytics** — selectable variables, time windows, multi-series plots, and deviation markers.
5. **Alarms & Events** — searchable/filterable event register with severity, parameter, message, timestamp, and detail view.
6. **Recommendations** — active deviation, observed value, expected range, likely causes, recommended actions, and acknowledgement state.

The left navigation, global search, operating-condition badge, clock, last-update indicator, and user/avatar control remain consistent across pages.

## 2. Problem and opportunity

Distillation operation depends on interacting temperatures, pressure, flows, reflux, heat input, and product quality. A static dataset or process description does not provide timely process visibility or decision support. Live plant access is unavailable for this study, so a published dataset must be transformed into a safe, replayable simulation.

The opportunity is to demonstrate an end-to-end chain:

`published measurements → validated data stream → virtual column state → limits/deviation detection → alarm/event → advisory recommendation → evaluation evidence`

## 3. Goals and non-goals

### Goals

- Replay selected published records sequentially with a controllable clock.
- Show current values, units, timestamps, normal ranges, and health status.
- Visualise the column and its main material/energy flows.
- Detect and classify threshold deviations and data-quality issues.
- Record alarms/events with stable IDs and audit-friendly timestamps.
- Generate deterministic, explainable recommendations from configured rules.
- Compare detection and display outputs with labelled abnormal periods or defined test cases.
- Make the prototype usable on a desktop browser at the reference dashboard resolution.

### Non-goals for MVP

- Closed-loop control or writing commands to a real column.
- Claiming a physics-accurate plant simulator when the implementation is data-driven.
- Predictive maintenance, optimisation, or autonomous control.
- Multi-tenant permissions, plant integrations, or production-grade historian storage.
- Treating the current JSON metadata record as the measurement dataset.

## 4. Users and primary jobs

| User | Job to be done |
|---|---|
| Process operator/reviewer | See whether the column is within limits, identify what changed, and follow a suggested check. |
| Process engineer/researcher | Inspect variables and trends, validate limits, examine model/data status, and compare scenarios. |
| Project evaluator/supervisor | Replay a scenario and verify that alarms, timing, values, and recommendations are consistent with the reference data. |

## 5. Functional requirements

### FR-1 Data ingestion and replay

- Accept a documented measurement file plus metadata and variable definitions.
- Normalize timestamps, names, units, and missing-value representations.
- Validate duplicate timestamps, missing values, impossible values, and outliers; retain a quality report.
- Select a replay experiment/scenario and expose play, pause, reset, step, and replay-speed controls.
- Publish a new application state on each replay tick and show the source timestamp separately from browser time.
- Clearly label the source as **Published Dataset** and the stream as **Simulated**.

### FR-2 Process state and calculations

At minimum support: column pressure, top temperature, bottom temperature, feed flow, reflux flow or reflux ratio, reboiler duty, distillate flow, bottom-product flow, distillate purity, and bottom purity, subject to availability in the selected dataset.

Derived values must show their formula and source tags. Example: `reflux ratio = reflux flow / distillate flow` when the required inputs exist. If a value is unavailable, show `Unavailable` rather than inventing it.

### FR-3 Operating limits and status

- Store a normal range, target, unit, severity policy, and source/rationale for each variable.
- Compute `Normal`, `Warning`, `High`, `Low`, `Critical`, `Stale`, or `Invalid` states.
- Show the current state consistently in KPI cards, tables, charts, alarms, and recommendations.
- Surface the overall condition as `Normal Operating Condition`, `Attention`, or `Critical` using the highest active severity.

### FR-4 Dashboard

- Display process schematic with feed, trays/sensors, condenser, reflux, reboiler, distillate, and bottoms.
- Display KPI cards with current value, unit, range/target, status icon, and compact history sparkline.
- Show a six-hour trend by default, with a clear deviation marker.
- Show the most recent alarms/events and an advisory recommendation summary.
- Show last update, source, replay state, and data freshness.

### FR-5 Process Data

- Provide a sortable table: parameter, current value, unit, normal range/target, status, source timestamp.
- Support search by parameter and filtering by status.
- Provide refresh/replay indication without silently changing the selected scenario.

### FR-6 Digital Twin Model

- Show a labelled virtual column and connected equipment/flows.
- Show model status (`Active`, `Paused`, `Error`), data sync (`Up to Date`, `Delayed`, `Unavailable`), last update, model type, operating mode, validation source, and target accuracy.
- Explain that the model is a monitoring representation updated by incoming process data.

### FR-7 Trends & Analytics

- Support 1h, 6h, 12h, and 24h windows, subject to available data.
- Allow variable selection and readable units/axes; support comparing series with different scales.
- Mark alarm onset, recovery, stale periods, and missing data.
- Show summary statistics and selected-period min/max/mean where data is available.

### FR-8 Alarms & Events

- Create events for threshold deviations, data-quality failures, stream updates, and recovery.
- Persist event ID, source timestamp, detection timestamp, severity, parameter, observed value, expected range, message, rule ID, and acknowledgement state.
- Provide search, severity/status filters, time sorting, and a detail view linking to the relevant trend interval.
- Avoid duplicate alerts on every tick; use an active-event lifecycle with open, acknowledged, recovered, and closed states.

### FR-9 Recommendations

- Generate deterministic rule-based advice from active alarms and configured context.
- Show deviation, observed value, expected range, magnitude, possible causes, recommended actions, confidence/qualification, and generated-at timestamp.
- Link each recommendation to its triggering alarm and rule.
- Allow acknowledgement and mark recommendations as resolved only when the underlying deviation recovers or a reviewer records resolution.
- Use advisory language; never imply that the application has actuated equipment.

### FR-10 Search, navigation, and resilience

- Keep navigation and global status elements consistent across all pages.
- Preserve selected scenario, time window, and filters while navigating.
- Show clear empty, loading, stale, invalid, and unavailable states.
- A browser refresh must restore a safe default state without corrupting replay history.

## 6. Data contract

The ingestion adapter must map the source file into the following logical structures:

```text
Dataset { id, name, version, sourceUrl, publishedAt, experimentId, timeZone }
TagDefinition { key, label, unit, description, normalMin, normalMax, target, sourceColumn, ruleId }
Measurement { datasetId, experimentId, timestamp, values: { tagKey: number|null }, qualityFlags[] }
Event { id, timestamp, detectedAt, severity, tagKey, value, expectedRange, message, ruleId, state }
Recommendation { id, eventId, causes[], actions[], generatedAt, status }
```

The supplied JSON currently describes a public Zenodo record and a downloadable ZIP, including record/version/access metadata. It does not contain the measurement rows. Before implementation, confirm the downloadable archive, its experiment files, feature definitions, units, labels, and licensing; then freeze a versioned adapter and sample fixture.

## 7. Detection and recommendation policy

1. Validate the incoming measurement and tag definition.
2. Compare the value with the configured range/target.
3. Apply hysteresis or persistence (for example, deviation must persist for N ticks) to prevent alert flapping.
4. Open or update one active event per rule/parameter; emit recovery when the value returns within limits.
5. Derive overall operating condition from the highest active severity.
6. Match active event(s) to an explainable recommendation rule.
7. Present the evidence and actions; keep acknowledgement separate from recovery.

Example MVP rule: if bottom temperature is above 315 °C, classify as Warning/High according to configured policy; display the observed value and range; propose checking reboiler duty, verifying feed conditions, and monitoring persistence. This is advisory and must be labelled as such.

## 8. End-to-end workflow

### A. Dataset preparation workflow

1. Acquire the published archive and record provenance.
2. Inspect files, timestamps, variables, units, labels, and experiment metadata.
3. Select the experiment and tags needed for the prototype.
4. Clean and normalize values while preserving raw data and quality flags.
5. Define justified operating ranges and deviation rules.
6. Produce a versioned fixture and data-quality report.
7. Load the fixture into the replay service.

### B. Runtime monitoring workflow

```text
Choose dataset/scenario
        ↓
Initialize replay clock and model state
        ↓
Read next timestamped measurement
        ↓
Validate + normalize + calculate derived values
        ↓
Update dashboard, table, model view, and trend buffers
        ↓
Evaluate limits, persistence, freshness, and quality
        ↓
Open/update/recover alarms and append event history
        ↓
Generate or update linked recommendation
        ↓
Operator/researcher inspects detail, acknowledges, or changes view
        ↓
Replay continues, pauses, steps, resets, or ends with an evaluation summary
```

### C. Deviation investigation workflow

1. User sees the global condition badge or KPI deviation.
2. User opens the alarm/event or recommendation.
3. System shows the exact value, range, source timestamp, rule, and linked trend window.
4. System lists possible causes and recommended checks.
5. User acknowledges the item or continues monitoring.
6. On recovery, the system records recovery time and closes the event according to policy.

## 9. Non-functional requirements

- **Clarity:** A first-time user can identify current condition, latest update, and active deviation without training.
- **Traceability:** Every alarm and recommendation links to a measurement, rule, and source timestamp.
- **Determinism:** Replaying the same fixture with the same rules produces the same states and events.
- **Responsiveness:** Main page interactions and navigation feel immediate on a normal desktop browser; chart rendering must not block replay.
- **Safety of scope:** No control commands, writes to plant systems, or claims of live industrial connectivity.
- **Accessibility:** Keyboard navigation, visible focus, semantic tables, adequate contrast, non-colour status cues, and readable chart summaries.
- **Observability:** Record replay status, processing errors, data-quality counts, event counts, and rule evaluations for evaluation.

## 10. Acceptance criteria for MVP

- A reviewer can load a versioned fixture and replay it from start to finish.
- All six pages are reachable through the sidebar and share the global status/header treatment.
- At least the documented core variables render with correct units and timestamps.
- A known out-of-range test record produces one correctly classified event, a visible trend marker, and a linked recommendation.
- Recovery produces a recovery/closed transition without duplicate event spam.
- Invalid or missing values are visibly marked and excluded from unsafe derived calculations.
- The model page distinguishes model status from data-sync status.
- The evaluation view/report can compare expected abnormal periods with detected events and timing.

## 11. Delivery workflow

1. **Alignment:** approve this PRD, page inventory, terminology, and success criteria.
2. **Data confirmation:** obtain the actual measurement archive and freeze the mapping/limits fixture.
3. **Architecture:** define ingestion adapter, replay engine, state store, rules engine, and UI contracts.
4. **Foundation:** implement shared layout, navigation, global status, and typed domain models.
5. **Vertical slice:** deliver one replay scenario through dashboard → alarm → recommendation.
6. **Page completion:** add Process Data, Model, Trends, Alarms, and Recommendations views.
7. **Evaluation:** replay normal and abnormal test cases; verify event timing, values, and recommendations.
8. **Polish:** accessibility, empty/stale/error states, performance, provenance, and research documentation.

## 12. Decisions required before build

- Confirm the real downloadable measurement files behind the supplied Zenodo metadata.
- Select the initial experiment and exact tag list.
- Approve the operating-range source and severity/persistence policy.
- Decide whether replay controls are visible to all users or only in a research/demo mode.
- Confirm whether Settings is part of MVP; it appears in the overview reference but is not one of the five requested content pages.
- Confirm the evaluation output: in-app summary, downloadable report, or both.

