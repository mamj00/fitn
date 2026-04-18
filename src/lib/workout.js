import { plans } from "../data/plans";

export const STORAGE_KEY = "fitn-tracker-v4";

const PROFILE_MIGRATIONS = {
  pareja: "mujer"
};

function mapProfileKey(profileKey) {
  return PROFILE_MIGRATIONS[profileKey] ?? profileKey;
}

function normalizeNumber(value, fallback) {
  const nextValue = Number(value);
  return Number.isFinite(nextValue) ? nextValue : fallback;
}

function isUntouchedState(state) {
  if (!state) {
    return true;
  }

  return state.sets.every((set) => !set.completed && !set.reps && !set.rir) && !state.notes;
}

export function createExerciseConfig(exercise) {
  return {
    reps: exercise.reps,
    startWeightKg: exercise.startWeightKg,
    enabled: exercise.defaultEnabled ?? true
  };
}

export function createExerciseState(exercise) {
  return {
    currentWeightKg: normalizeNumber(exercise.startWeightKg, 0),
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

function createProfileState(athlete) {
  const exerciseConfigs = {};

  for (const [dayKey, exercises] of Object.entries(athlete.days)) {
    exerciseConfigs[dayKey] = {};

    for (const exercise of exercises) {
      exerciseConfigs[dayKey][exercise.id] = createExerciseConfig(exercise);
    }
  }

  return {
    onboardingCompleted: false,
    selectedDay: "dia1",
    cardioMode: "cinta",
    cardioMinutes: 20,
    exerciseConfigs
  };
}

export function createInitialData() {
  const athletes = {};
  const profiles = {};

  for (const [athleteKey, athlete] of Object.entries(plans)) {
    athletes[athleteKey] = { days: {} };
    profiles[athleteKey] = createProfileState(athlete);

    for (const [dayKey, exercises] of Object.entries(athlete.days)) {
      athletes[athleteKey].days[dayKey] = {};

      for (const exercise of exercises) {
        athletes[athleteKey].days[dayKey][exercise.id] = createExerciseState(exercise);
      }
    }
  }

  return {
    activeProfile: null,
    profiles,
    athletes,
    sessions: []
  };
}

function migrateLegacyShape(parsed) {
  const next = structuredClone(parsed ?? {});

  if (next.activeProfile) {
    next.activeProfile = mapProfileKey(next.activeProfile);
  }

  if (next.athletes?.pareja && !next.athletes.mujer) {
    next.athletes.mujer = next.athletes.pareja;
    delete next.athletes.pareja;
  }

  if (next.profiles?.pareja && !next.profiles.mujer) {
    next.profiles.mujer = next.profiles.pareja;
    delete next.profiles.pareja;
  }

  if (Array.isArray(next.sessions)) {
    next.sessions = next.sessions.map((session) => ({
      ...session,
      athlete: mapProfileKey(session.athlete)
    }));
  }

  return next;
}

export function normalizeDataShape(parsed) {
  if (!parsed?.athletes || !Array.isArray(parsed?.sessions)) {
    return createInitialData();
  }

  const migrated = migrateLegacyShape(parsed);
  const merged = createInitialData();

  if (plans[migrated.activeProfile]) {
    merged.activeProfile = migrated.activeProfile;
  }

  merged.sessions = migrated.sessions
    .map((session) => {
      const athleteKey = mapProfileKey(session.athlete);

      if (!plans[athleteKey]) {
        return null;
      }

      const performedAt = session.performedAt ?? new Date().toISOString();

      return {
        ...session,
        athlete: athleteKey,
        performedAt,
        dateLabel: session.dateLabel ?? formatTimestamp(performedAt),
        cardioMode: session.cardioMode ?? "cinta",
        cardioMinutes: normalizeNumber(session.cardioMinutes, 0),
        cardioTargetMinutes: normalizeNumber(session.cardioTargetMinutes, session.cardioMinutes ?? 0),
        energyScore: normalizeNumber(session.energyScore, 0),
        completionPercent: normalizeNumber(session.completionPercent, 0)
      };
    })
    .filter(Boolean);

  for (const athleteKey of Object.keys(merged.athletes)) {
    const storedProfile = migrated.profiles?.[athleteKey];

    if (storedProfile) {
      merged.profiles[athleteKey] = {
        ...merged.profiles[athleteKey],
        onboardingCompleted: Boolean(storedProfile.onboardingCompleted),
        selectedDay: storedProfile.selectedDay ?? merged.profiles[athleteKey].selectedDay,
        cardioMode: storedProfile.cardioMode ?? merged.profiles[athleteKey].cardioMode,
        cardioMinutes: normalizeNumber(storedProfile.cardioMinutes, merged.profiles[athleteKey].cardioMinutes)
      };
    }

    for (const [dayKey, exercises] of Object.entries(plans[athleteKey].days)) {
      for (const exercise of exercises) {
        const storedConfig = storedProfile?.exerciseConfigs?.[dayKey]?.[exercise.id];

        if (storedConfig) {
          merged.profiles[athleteKey].exerciseConfigs[dayKey][exercise.id] = {
            ...merged.profiles[athleteKey].exerciseConfigs[dayKey][exercise.id],
            reps: storedConfig.reps ?? merged.profiles[athleteKey].exerciseConfigs[dayKey][exercise.id].reps,
            startWeightKg: normalizeNumber(
              storedConfig.startWeightKg,
              merged.profiles[athleteKey].exerciseConfigs[dayKey][exercise.id].startWeightKg
            ),
            enabled:
              typeof storedConfig.enabled === "boolean"
                ? storedConfig.enabled
                : merged.profiles[athleteKey].exerciseConfigs[dayKey][exercise.id].enabled
          };
        }

        const storedExercise = migrated.athletes?.[athleteKey]?.days?.[dayKey]?.[exercise.id];

        if (!storedExercise) {
          continue;
        }

        merged.athletes[athleteKey].days[dayKey][exercise.id] = {
          ...merged.athletes[athleteKey].days[dayKey][exercise.id],
          ...storedExercise,
          currentWeightKg: normalizeNumber(
            storedExercise.currentWeightKg,
            merged.profiles[athleteKey].exerciseConfigs[dayKey][exercise.id].startWeightKg
          )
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

export function getConfiguredExercises(profileSettings, athleteKey, dayKey, options = {}) {
  const baseExercises = plans[athleteKey]?.days?.[dayKey] ?? [];
  const includeDisabled = Boolean(options.includeDisabled);

  const mergedExercises = baseExercises.map((exercise) => ({
    ...exercise,
    ...profileSettings?.exerciseConfigs?.[dayKey]?.[exercise.id]
  }));

  return includeDisabled ? mergedExercises : mergedExercises.filter((exercise) => exercise.enabled !== false);
}

export function syncProfileWithConfig(nextData, athleteKey) {
  const profile = nextData.profiles[athleteKey];

  for (const [dayKey, exercises] of Object.entries(plans[athleteKey].days)) {
    for (const exercise of exercises) {
      const config = profile.exerciseConfigs[dayKey][exercise.id];
      const state = nextData.athletes[athleteKey].days[dayKey][exercise.id];

      if (isUntouchedState(state)) {
        nextData.athletes[athleteKey].days[dayKey][exercise.id] = createExerciseState({
          ...exercise,
          reps: config.reps,
          startWeightKg: config.startWeightKg
        });
      }
    }
  }
}

export function formatTimestamp(date = new Date()) {
  return new Intl.DateTimeFormat("es-ES", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(date));
}

export function parseRepsRange(repText) {
  const normalized = String(repText).replace("-", "-").replace("-", "-");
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
  const repsValues = completedSets.map((set) => normalizeNumber(set.reps, 0));
  const rirValues = completedSets
    .map((set) => normalizeNumber(set.rir, Number.NaN))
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
      reason: "Antes de subir peso, termina todas las series con tecnica limpia."
    };
  }

  if (belowMinRange) {
    return {
      tone: "warning",
      label: "Baja un escalon",
      nextWeightKg: Math.max(0, state.currentWeightKg - exercise.microStepKg),
      reason: "Te quedaste por debajo del rango objetivo en alguna serie."
    };
  }

  if (hitTopRange && (avgRir === null || avgRir >= 2)) {
    return {
      tone: "success",
      label: "Puedes subir peso",
      nextWeightKg: state.currentWeightKg + exercise.microStepKg,
      reason: `Cumpliste el rango alto con margen. Siguiente sesion: +${exercise.microStepKg} kg.`
    };
  }

  if (avgRir !== null && avgRir < 1) {
    return {
      tone: "danger",
      label: "Manten el peso",
      nextWeightKg: state.currentWeightKg,
      reason: "El esfuerzo fue demasiado alto. Consolida tecnica antes de progresar."
    };
  }

  return {
    tone: "info",
    label: "Manten y consolida",
    nextWeightKg: state.currentWeightKg,
    reason: "Buena sesion. Repite la carga hasta completar todo con mas control."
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
    .map((session) => normalizeNumber(session.energyScore, 0))
    .filter((value) => value > 0);
  const totalCardio = sessions.reduce((total, session) => total + normalizeNumber(session.cardioMinutes, 0), 0);

  return {
    totalSessions: sessions.length,
    sessionsLast7Days: recentSessions.length,
    averageEnergy: energyValues.length
      ? (energyValues.reduce((total, value) => total + value, 0) / energyValues.length).toFixed(1)
      : "-",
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

