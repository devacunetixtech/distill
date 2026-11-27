import record from '../../JSON data for distillation column.json';

export const datasetSource = {
  id: String(record.id),
  title: record.metadata?.title ?? 'Published distillation dataset',
  description: record.metadata?.description ?? 'Published process data',
  version: record.metadata?.version ?? 'unknown',
  status: record.status,
  access: record.access?.files ?? 'unknown',
  created: record.created,
  repository: record.custom_fields?.['code:codeRepository'] ?? null,
  archive: Object.values(record.files?.entries ?? {})[0] ?? null,
};

// Development fixture. The adapter can be replaced with OPC UA, MQTT, or REST
// without changing the page components or their data contract.
export const initialProcessState = {
  timestamp: '2025-04-27T14:32:18.000Z',
  mode: 'development-live',
  connection: 'connected',
  values: {
    pressure: 1.85,
    topTemp: 78.4,
    bottomTemp: 318.4,
    feedFlow: 350.0,
    refluxFlow: 60.3,
    refluxRatio: 1.32,
    distillateFlow: 120.5,
    distillatePurity: 95.6,
    bottomPurity: 92.3,
    reboilerDuty: 28.5,
  },
};

export const tagDefinitions = [
  { key: 'pressure', label: 'Column Pressure', unit: 'bar', range: '1.70 – 2.00 bar', min: 1.7, max: 2.0 },
  { key: 'topTemp', label: 'Top Temperature', unit: '°C', range: '75 – 85 °C', min: 75, max: 85 },
  { key: 'bottomTemp', label: 'Bottom Temperature', unit: '°C', range: '300 – 315 °C', min: 300, max: 315 },
  { key: 'feedFlow', label: 'Feed Flow', unit: 'm³/h', range: '300 – 400 m³/h', min: 300, max: 400 },
  { key: 'refluxFlow', label: 'Reflux Flow', unit: 'm³/h', range: '50 – 70 m³/h', min: 50, max: 70 },
  { key: 'distillatePurity', label: 'Distillate Purity', unit: '%', range: '≥ 95 %', min: 95, max: Infinity },
  { key: 'bottomPurity', label: 'Bottom Purity', unit: '%', range: '≥ 90 %', min: 90, max: Infinity },
];

export const seededEvents = [
  { id: 'BTEMP-HIGH-01', time: '14:21', severity: 'Warning', parameter: 'Bottom Temp.', message: 'Above expected range (318.4 °C)' },
  { id: 'PRESSURE-FLUCT-01', time: '12:15', severity: 'Warning', parameter: 'Pressure', message: 'Fluctuation detected' },
  { id: 'DATA-UPDATE-01', time: '10:32', severity: 'Info', parameter: 'Data Stream', message: 'Process data updated' },
  { id: 'TRAY-TEMP-01', time: '09:11', severity: 'Alert', parameter: 'Tray Temp.', message: 'Deviation > 10 °C' },
];

export const makeReplaySamples = (count = 240) => Array.from({ length: count }, (_, index) => {
  const t = index / 10;
  return {
    timestamp: new Date(Date.parse(initialProcessState.timestamp) - (count - index) * 60000).toISOString(),
    pressure: Number((1.84 + Math.sin(t / 4) * 0.025).toFixed(2)),
    topTemp: Number((78.2 + Math.sin(t / 5) * 1.4).toFixed(1)),
    bottomTemp: Number((312 + Math.sin(t / 4) * 2.1 + (index > count - 34 ? 5.6 : 0)).toFixed(1)),
    feedFlow: Number((350 + Math.cos(t / 3) * 4).toFixed(1)),
    refluxFlow: Number((60.3 + Math.sin(t / 3) * 0.7).toFixed(1)),
    refluxRatio: Number((1.32 + Math.cos(t / 5) * 0.025).toFixed(2)),
    distillateFlow: Number((120.5 + Math.sin(t / 4) * 1.4).toFixed(1)),
    distillatePurity: Number((95.6 + Math.sin(t / 4) * 0.3).toFixed(1)),
    bottomPurity: Number((92.3 + Math.cos(t / 4) * 0.2).toFixed(1)),
    reboilerDuty: Number((28.5 + Math.sin(t / 3) * 0.35).toFixed(1)),
  };
});
