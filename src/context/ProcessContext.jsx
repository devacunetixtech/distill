import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  datasetSource,
  initialProcessState,
  makeReplaySamples,
  seededEvents,
  tagDefinitions,
} from "../data/source";
import alarmAudioUrl from "../../mixkit-facility-alarm-sound-999.wav";

const ProcessContext = createContext(null);
const HISTORIAN_KEY = "distilltwin.historian.v1";
const ALARMS_KEY = "distilltwin.alarms.v1";
const SAMPLE_INTERVAL_MS = 10000;

function loadJson(key, fallback) {
  try {
    return JSON.parse(
      window.localStorage.getItem(key) || JSON.stringify(fallback),
    );
  } catch {
    return fallback;
  }
}

function evaluateAlarm(tag, value) {
  if (tag.max !== Infinity && value > tag.max)
    return {
      severity: value > tag.max + 5 ? "Alert" : "Warning",
      message: `Above expected range (${value} ${tag.unit})`,
    };
  if (value < tag.min)
    return {
      severity: "Warning",
      message: `Below expected range (${value} ${tag.unit})`,
    };
  return null;
}

function initialAlarmState() {
  const tag = tagDefinitions.find((item) => item.key === "bottomTemp");
  const value = initialProcessState.values.bottomTemp;
  const evaluation = evaluateAlarm(tag, value);
  return evaluation
    ? [
        {
          id: `${tag.key}-limit`,
          tagKey: tag.key,
          parameter: tag.label,
          value,
          expectedRange: tag.range,
          severity: evaluation.severity,
          message: evaluation.message,
          state: "active",
          timestamp: initialProcessState.timestamp,
        },
      ]
    : [];
}

function alarmEvent(alarm) {
  return {
    id: alarm.id,
    time: new Date(alarm.timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
    severity: alarm.severity,
    parameter: alarm.parameter,
    message: alarm.message,
  };
}

function loadAlarmState() {
  const saved = loadJson(ALARMS_KEY, null);
  return saved && saved.length ? saved : initialAlarmState();
}

export function ProcessProvider({ children }) {
  const replaySamples = useRef(makeReplaySamples());
  const [mode, setMode] = useState(
    () => window.localStorage.getItem("distilltwin.mode") || "live",
  );
  const [playing, setPlaying] = useState(true);
  const [replayCursor, setReplayCursor] = useState(
    replaySamples.current.length - 1,
  );
  const [state, setState] = useState(initialProcessState);
  const [history, setHistory] = useState(() => loadJson(HISTORIAN_KEY, []));
  const [alarms, setAlarms] = useState(loadAlarmState);
  const [events, setEvents] = useState(() =>
    [...seededEvents, ...loadAlarmState().map(alarmEvent)].slice(-50),
  );
  const [soundReady, setSoundReady] = useState(false);
  const [muted, setMuted] = useState(
    () => window.localStorage.getItem("distilltwin.alarmMuted") === "true",
  );
  const [soundPreferred, setSoundPreferred] = useState(
    () => window.localStorage.getItem("distilltwin.alarmEnabled") === "true",
  );
  const [criticalSilenced, setCriticalSilenced] = useState(false);
  const audioContext = useRef(null);
  const alarmAudio = useRef(null);
  const spikeUntil = useRef(0);
  const criticalLoop = useRef(null);
  const knownActiveAlarms = useRef(
    new Set(
      loadAlarmState()
        .filter(
          (alarm) => alarm.state === "active" || alarm.state === "acknowledged",
        )
        .map((alarm) => alarm.id),
    ),
  );

  const enableAlarmSound = () => {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    if (!audioContext.current) audioContext.current = new AudioContext();
    audioContext.current.resume();
    const audio = ensureAlarmAudio();
    audio.volume = 0;
    audio.play().then(() => {
      audio.pause();
      audio.currentTime = 0;
      audio.volume = 0.85;
    }).catch(() => undefined);
    window.localStorage.setItem("distilltwin.alarmEnabled", "true");
    setSoundPreferred(true);
    setSoundReady(true);
  };

  const ensureAlarmAudio = () => {
    if (!alarmAudio.current) {
      alarmAudio.current = new Audio(alarmAudioUrl);
      alarmAudio.current.preload = "auto";
      alarmAudio.current.volume = 0.85;
    }
    return alarmAudio.current;
  };

  const playAlarmSound = (force = false) => {
    if (muted && !force) return;
    const audio = ensureAlarmAudio();
    audio.loop = false;
    audio.currentTime = 0;
    audio.play().catch(() => setSoundReady(false));
  };

  const testAlarmSound = () => {
    const audio = ensureAlarmAudio();
    setMuted(false);
    window.localStorage.setItem("distilltwin.alarmMuted", "false");
    window.localStorage.setItem("distilltwin.alarmEnabled", "true");
    setSoundPreferred(true);
    audio.loop = false;
    audio.currentTime = 0;
    audio.play().then(() => setSoundReady(true)).catch(() => setSoundReady(false));
  };

  const simulateTemperatureSpike = () => {
    const timestamp = new Date().toISOString();
    spikeUntil.current = Date.now() + 10000;
    setState((current) => ({
      ...current,
      timestamp,
      values: { ...current.values, bottomTemp: 324.5 },
    }));
    // Remove the current alarm first so this test represents a newly opened alarm.
    setAlarms((current) =>
      current.filter((alarm) => alarm.id !== "bottomTemp-limit"),
    );
    window.setTimeout(() => {
      const alarm = {
        id: "bottomTemp-limit",
        tagKey: "bottomTemp",
        parameter: "Bottom Temperature",
        value: 324.5,
        expectedRange: "300 – 315 °C",
        severity: "Alert",
        message: "Above critical range (324.5 °C)",
        state: "active",
        timestamp: new Date().toISOString(),
      };
      setAlarms((current) => [
        ...current.filter((item) => item.id !== alarm.id),
        alarm,
      ]);
    }, 250);
  };

  const readDevelopmentStream = () => {
    const tick = Date.now() / 2200;
    return {
      ...initialProcessState.values,
      pressure: Number((1.85 + Math.sin(tick) * 0.025).toFixed(2)),
      topTemp: Number((78.4 + Math.sin(tick / 1.5) * 1.1).toFixed(1)),
      bottomTemp: Number((316.8 + Math.sin(tick / 2) * 2.2).toFixed(1)),
      feedFlow: Number((350 + Math.cos(tick / 3) * 3).toFixed(1)),
      refluxFlow: Number((60.3 + Math.cos(tick) * 0.8).toFixed(1)),
      refluxRatio: Number((1.32 + Math.sin(tick / 3) * 0.02).toFixed(2)),
      distillatePurity: Number((95.6 + Math.cos(tick / 2) * 0.25).toFixed(1)),
    };
  };

  useEffect(() => {
    if (!soundPreferred || audioContext.current) return undefined;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return undefined;
    const context = new AudioContext();
    audioContext.current = context;
    context
      .resume()
      .then(() => setSoundReady(context.state === "running"))
      .catch(() => setSoundReady(false));
    return undefined;
  }, [soundPreferred]);

  useEffect(() => {
    window.localStorage.setItem("distilltwin.mode", mode);
  }, [mode]);

  useEffect(() => {
    if (!playing) return undefined;
    const timer = window.setInterval(() => {
      let sample;
      if (mode === "replay") {
        const next = (replayCursor + 1) % replaySamples.current.length;
        setReplayCursor(next);
        sample = replaySamples.current[next];
      } else {
        sample = {
          timestamp: new Date().toISOString(),
          ...readDevelopmentStream(),
        };
      }
      if (Date.now() < spikeUntil.current) sample.bottomTemp = 324.5;
      const timestamp = sample.timestamp || new Date().toISOString();
      const values = { ...sample };
      delete values.timestamp;
      setState((current) => ({
        ...current,
        timestamp,
        mode,
        connection: "connected",
        values,
      }));
      setHistory((current) => {
        const nextHistory = [...current, { timestamp, ...values }].slice(-2000);
        window.localStorage.setItem(HISTORIAN_KEY, JSON.stringify(nextHistory));
        return nextHistory;
      });
      setAlarms((current) => {
        let nextAlarms = [...current];
        tagDefinitions.forEach((tag) => {
          const evaluation = evaluateAlarm(tag, values[tag.key]);
          const id = `${tag.key}-limit`;
          const existing = nextAlarms.find((alarm) => alarm.id === id);
          if (evaluation && !existing)
            nextAlarms.push({
              id,
              tagKey: tag.key,
              parameter: tag.label,
              value: values[tag.key],
              expectedRange: tag.range,
              severity: evaluation.severity,
              message: evaluation.message,
              state: "active",
              timestamp,
            });
          if (evaluation && existing)
            nextAlarms = nextAlarms.map((alarm) =>
              alarm.id === id
                ? {
                    ...alarm,
                    value: values[tag.key],
                    message: evaluation.message,
                    severity: evaluation.severity,
                  }
                : alarm,
            );
          if (!evaluation && existing && existing.state !== "recovered")
            nextAlarms = nextAlarms.map((alarm) =>
              alarm.id === id
                ? { ...alarm, state: "recovered", recoveredAt: timestamp }
                : alarm,
            );
        });
        const compact = nextAlarms.slice(-100);
        window.localStorage.setItem(ALARMS_KEY, JSON.stringify(compact));
        return compact;
      });
    }, SAMPLE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [mode, playing, replayCursor]);

  useEffect(() => {
    const activeIds = alarms
      .filter(
        (alarm) => alarm.state === "active" || alarm.state === "acknowledged",
      )
      .map((alarm) => alarm.id);
    const opened = activeIds.some((id) => !knownActiveAlarms.current.has(id));
    if (opened) playAlarmSound();
    knownActiveAlarms.current = new Set(activeIds);
  }, [alarms]);

  const criticalActive = alarms.some(
    (alarm) => alarm.state === "active" && alarm.severity === "Alert",
  );

  useEffect(() => {
    if (!criticalActive) {
      setCriticalSilenced(false);
      if (alarmAudio.current) {
        alarmAudio.current.pause();
        alarmAudio.current.currentTime = 0;
      }
      if (criticalLoop.current) window.clearInterval(criticalLoop.current);
      criticalLoop.current = null;
      return undefined;
    }
    if (!soundReady || muted || criticalSilenced) {
      if (alarmAudio.current) {
        alarmAudio.current.pause();
        alarmAudio.current.currentTime = 0;
      }
      return undefined;
    }
    const audio = ensureAlarmAudio();
    audio.loop = true;
    audio.currentTime = 0;
    audio.play().catch(() => setSoundReady(false));
    return () => {
      if (alarmAudio.current) {
        alarmAudio.current.pause();
        alarmAudio.current.currentTime = 0;
      }
      if (criticalLoop.current) window.clearInterval(criticalLoop.current);
      criticalLoop.current = null;
    };
  }, [criticalActive, soundReady, muted, criticalSilenced]);

  useEffect(() => {
    const active = alarms.filter(
      (alarm) => alarm.state === "active" || alarm.state === "acknowledged",
    );
    const generated = active
      .filter((alarm) => !events.some((event) => event.id === alarm.id))
      .map(alarmEvent);
    if (generated.length)
      setEvents((current) => [...current, ...generated].slice(-50));
  }, [alarms, events]);

  const current = state.values;
  const rows = useMemo(
    () =>
      tagDefinitions.map((tag) => ({
        ...tag,
        value: current[tag.key],
        status: evaluateAlarm(tag, current[tag.key]) ? "High" : "Normal",
      })),
    [current],
  );
  const activeAlarms = alarms.filter(
    (alarm) => alarm.state === "active" || alarm.state === "acknowledged",
  );
  const status = activeAlarms.some((alarm) => alarm.severity === "Alert")
    ? "Critical"
    : activeAlarms.length
      ? "Attention"
      : "Normal Operating Condition";
  const ageSeconds = Math.max(
    0,
    Math.floor((Date.now() - new Date(state.timestamp).getTime()) / 1000),
  );

  const value = useMemo(
    () => ({
      state,
      current,
      history,
      alarms,
      activeAlarms,
      events,
      rows,
      status,
      ageSeconds,
      mode,
      playing,
      soundReady,
      soundPreferred,
      muted,
      criticalActive,
      criticalSilenced,
      datasetSource,
      tagDefinitions,
      replaySamples: replaySamples.current,
      togglePlaying: () => setPlaying((value) => !value),
      setMode: (next) => {
        setMode(next);
        setPlaying(true);
      },
      enableAlarmSound,
      testAlarmSound,
      simulateTemperatureSpike,
      stopCriticalAlarm: () => setCriticalSilenced(true),
      toggleMute: () =>
        setMuted((value) => {
          window.localStorage.setItem("distilltwin.alarmMuted", String(!value));
          return !value;
        }),
      reset: () => {
        setState(initialProcessState);
        setHistory([]);
        setAlarms([]);
        setEvents(seededEvents);
        window.localStorage.removeItem(HISTORIAN_KEY);
        window.localStorage.removeItem(ALARMS_KEY);
      },
      acknowledgeAlarm: (id) =>
        setAlarms((current) => {
          const next = current.map((alarm) =>
            alarm.id === id
              ? {
                  ...alarm,
                  state: "acknowledged",
                  acknowledgedAt: new Date().toISOString(),
                }
              : alarm,
          );
          window.localStorage.setItem(ALARMS_KEY, JSON.stringify(next));
          return next;
        }),
    }),
    [
      state,
      current,
      history,
      alarms,
      activeAlarms,
      events,
      rows,
      status,
      ageSeconds,
      mode,
      playing,
      soundReady,
      soundPreferred,
      muted,
      criticalActive,
      criticalSilenced,
    ],
  );
  return (
    <ProcessContext.Provider value={value}>{children}</ProcessContext.Provider>
  );
}

export function useProcess() {
  const context = useContext(ProcessContext);
  if (!context)
    throw new Error("useProcess must be used inside ProcessProvider");
  return context;
}
