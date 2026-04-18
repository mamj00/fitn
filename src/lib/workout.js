import { plans } from "../data/plans";

export const STORAGE_KEY = "fitn-tracker-v2";

export function createExerciseState(exercise) {
  return {
    currentWeightKg: exercise.startWeightKg,
    targetRir: 2,
    notes: "",
    sets: Array.from({ length: exercise.sets }, (_, index) => ({
      setNumber: index + 1,
      reps: "",
      completed: false,
      rir: ""
    })),
    updatedAt: ""
  };
}

export function createInitialData() {
  const athletes = {};

  for (const [athleteKey, athlete] of Object.entries(plans)) {
    athletes[athleteKey] = { days: {} };

    for (const [dayKey, exercises] of Object.entries(athlete.days)) {
      athletes[athleteKey].days[dayKey] = {};

      for (const exercise of exercises) {
        athletes[athleteKey].days[dayKey][exercise.id] = createExerciseState(exercise);
      }
    }
  }

  return {
    athletes,
    sessions: []
  };
}

export function normalizeDataShape(parsed) {
  if (!parsed?.athletes || !Array.isArray(parsed?.sessions)) {
    return createInitialData();
  }

  const merged = createInitialData();
  merged.sessions = parsed.sessions.map((session) => ({
    ...session,
    performedAt: session.performedAt ?? new Date().toISOString(),
    dateLabel: session.dateLabel ?? formatTimestamp(session.performedAt ?? new Date())
  }));

  for (const athleteKey of Object.keys(merged.athletes)) {
    for (const dayKey of Object.keys(merged.athletes[athleteKey].days)) {
      for (const exerciseId of Object.keys(merged.athletes[athleteKey].days[dayKey])) {
        const storedExercise = parsed.athletes?.[athleteKey]?.days?.[dayKey]?.[exerciseId];

        if (!storedExercise) {
          continue;
        }

        merged.athletes[athleteKey].days[dayKey][exerciseId] = {
          ...merged.athletes[athleteKey].days[dayKey][exerciseId],
          ...storedExercise
        };
      }
    }
  }

  return merged;
}

export function loadStoredData() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return createInitialData();
    }

    return normalizeDataShape(JSON.parse(raw));
  } catch {
    return createInitialData();
  }
}

export function saveStoredData(data) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function formatTimestamp(date = new Date()) {
  return new Intl.DateTimeFormat("es-ES", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(date));
}

export function parseRepsRange(repText) {
  const normalized = repText.replace("–", "-").replace("—", "-");
  const matches = normalized.match(/\d+/g)?.map(Number) ?? [];

  if (matches.length >= 2) {
    return {
      min: matches[0],
      max: matches[1]
    };
  }

  const value = matches[0] ?? 12;
  return {
    min: value,
    max: value
  };
}

export function getRangeMidpoint(repText) {
  const { min, max } = parseRepsRange(repText);
  return Math.round((min + max) / 2);
}

export function getProgressionAdvice(exercise, state) {
  const repsRange = parseRepsRange(exercise.reps);
  const completedSets = state.sets.filter((set) => set.completed);
  const allSetsDone = completedSets.length === exercise.sets;
  const repsValues = completedSets.map((set) => Number(set.reps) || 0);
  const rirValues = completedSets
    .map((set) => Number(set.rir))
    .filter((value) => Number.isFinite(value));
  const avgRir = rirValues.length
    ? rirValues.reduce((total, value) => total + value, 0) / rirValues.length
    : null;
  const hitTopRange = repsValues.length > 0 && repsValues.every((value) => value >= repsRange.max);
  const belowMinRange = repsValues.some((value) => value > 0 && value < repsRange.min);

  if (!allSetsDone) {
    return {
      tone: "neutral",
      label: "Completa todas las series",
      nextWeightKg: state.currentWeightKg,
      reason: "Antes de subir peso, intenta terminar todas las series con técnica limpia."
    };
  }

  if (belowMinRange) {
    return {
      tone: "warning",
      label: "Baja un escalón",
      nextWeightKg: Math.max(0, state.currentWeightKg - exercise.microStepKg),
      reason: "Te quedaste por debajo del rango objetivo en alguna serie."
    };
  }

  if (hitTopRange && (avgRir === null || avgRir >= 2)) {
    return {
      tone: "success",
      label: "Puedes subir peso",
      nextWeightKg: state.currentWeightKg + exercise.microStepKg,
      reason: `Cumpliste el rango alto con margen. Siguiente sesión: +${exercise.microStepKg} kg.`
    };
  }

  if (avgRir !== null && avgRir < 1) {
    return {
      tone: "danger",
      label: "Mantén el peso",
      nextWeightKg: state.currentWeightKg,
      reason: "El esfuerzo fue demasiado alto. Consolida técnica antes de progresar."
    };
  }

  return {
    tone: "info",
    label: "Mantén y consolida",
    nextWeightKg: state.currentWeightKg,
    reason: "Buena sesión. Repite la carga hasta completar todas las series con más control."
  };
}

export function getAthleteInsights(sessions) {
  const now = Date.now();
  const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;
  const recentSessions = sessions.filter((session) => {
    const value = Date.parse(session.performedAt ?? "");
    return Number.isFinite(value) && value >= sevenDaysAgo;
  });
  const energyValues = sessions
    .map((session) => Number(session.energyScore))
    .filter((value) => Number.isFinite(value) && value > 0);
  const totalCardio = sessions.reduce((total, session) => total + (Number(session.cardioMinutes) || 0), 0);

  return {
    totalSessions: sessions.length,
    sessionsLast7Days: recentSessions.length,
    averageEnergy: energyValues.length
      ? (energyValues.reduce((total, value) => total + value, 0) / energyValues.length).toFixed(1)
      : "—",
    totalCardio
  };
}

export function buildPreviousEntryMap(sessions) {
  const previousEntries = {};

  for (const session of sessions) {
    for (const exercise of session.exercises ?? []) {
      if (!previousEntries[exercise.exerciseId]) {
        previousEntries[exercise.exerciseId] = {
          ...exercise,
          dateLabel: session.dateLabel,
          day: session.day
        };
      }
    }
  }

  return previousEntries;
}

export function exportPayload(data) {
  return {
    version: 2,
    exportedAt: new Date().toISOString(),
    data
  };
}

export function parseImportedPayload(text) {
  const parsed = JSON.parse(text);
  const payload = parsed?.data ?? parsed;
  return normalizeDataShape(payload);
}
