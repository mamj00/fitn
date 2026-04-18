import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowUp,
  Bike,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Dumbbell,
  Flame,
  Footprints,
  HeartPulse,
  History,
  LogOut,
  Mars,
  Pause,
  Play,
  RotateCcw,
  Save,
  Settings2,
  ShieldCheck,
  Target,
  Venus,
  Waves
} from "lucide-react";
import { plans } from "./data/plans";
import {
  buildPreviousEntryMap,
  createExerciseState,
  formatTimestamp,
  getAthleteInsights,
  getConfiguredExercises,
  getProgressionAdvice,
  getRangeMidpoint,
  loadStoredData,
  saveStoredData
} from "./lib/workout";

const cardioOptions = [
  { id: "cinta", label: "Cinta", description: "Caminata suave o inclinada", icon: Footprints },
  { id: "bici", label: "Bici", description: "Ritmo comodo y constante", icon: Bike },
  { id: "eliptica", label: "Eliptica", description: "Impacto bajo y continuo", icon: Activity }
];

const categoryIcons = {
  Pierna: Waves,
  Espalda: Activity,
  Pecho: HeartPulse,
  Hombro: ArrowUp,
  Core: ShieldCheck,
  "Glúteo": Target
};

const profileIcons = { mujer: Venus, hombre: Mars };
const dayLabels = { dia1: "Dia 1", dia2: "Dia 2" };

function cloneData(data) {
  return structuredClone(data);
}

function getInitialScreen(data) {
  if (!data.activeProfile) return "access";
  return data.profiles[data.activeProfile]?.onboardingCompleted ? "session" : "onboarding";
}

function normalizeMinutes(value) {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) return 20;
  return Math.min(90, Math.max(5, Math.round(numericValue)));
}

function formatTimer(totalSeconds) {
  const safe = Math.max(0, totalSeconds);
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function buildDraft(profile) {
  const exerciseConfigs = {};
  for (const [dayKey, exercises] of Object.entries(profile.exerciseConfigs)) {
    exerciseConfigs[dayKey] = {};
    for (const [exerciseId, config] of Object.entries(exercises)) {
      exerciseConfigs[dayKey][exerciseId] = {
        reps: config.reps,
        startWeightKg: String(config.startWeightKg)
      };
    }
  }
  return {
    cardioMode: profile.cardioMode,
    cardioMinutes: String(profile.cardioMinutes),
    exerciseConfigs
  };
}

function normalizeDraft(draft, athleteKey) {
  const normalized = {
    cardioMode: draft.cardioMode,
    cardioMinutes: normalizeMinutes(draft.cardioMinutes),
    exerciseConfigs: {}
  };

  for (const [dayKey, exercises] of Object.entries(plans[athleteKey].days)) {
    normalized.exerciseConfigs[dayKey] = {};
    for (const exercise of exercises) {
      const next = draft.exerciseConfigs?.[dayKey]?.[exercise.id];
      normalized.exerciseConfigs[dayKey][exercise.id] = {
        reps: next?.reps?.trim() || exercise.reps,
        startWeightKg: Math.max(0, Number(next?.startWeightKg ?? exercise.startWeightKg) || exercise.startWeightKg)
      };
    }
  }

  return normalized;
}

function resetDayState(nextData, athleteKey, dayKey, exercises) {
  exercises.forEach((exercise) => {
    nextData.athletes[athleteKey].days[dayKey][exercise.id] = {
      ...createExerciseState(exercise),
      updatedAt: formatTimestamp()
    };
  });
}

function initializeProfileState(nextData, athleteKey) {
  Object.keys(plans[athleteKey].days).forEach((dayKey) => {
    resetDayState(nextData, athleteKey, dayKey, getConfiguredExercises(nextData.profiles[athleteKey], athleteKey, dayKey));
  });
}

function ScreenAccess({ onPick }) {
  return (
    <section className="app-stack">
      <section className="surface hero-card">
        <div className="hero-topline">
          <span className="status-pill status-pill-strong">Fitn movil</span>
          <span className="status-pill">Acceso rapido</span>
        </div>
        <h1>Login sin password</h1>
        <p className="hero-copy">Entras como hombre o mujer, haces onboarding y entrenas con flujo next step.</p>
      </section>

      <section className="profile-grid">
        {Object.entries(plans).map(([profileKey, plan]) => {
          const Icon = profileIcons[profileKey] ?? Dumbbell;
          return (
            <article key={profileKey} className="surface profile-card">
              <div className="profile-icon"><Icon size={22} /></div>
              <div className="card-copy">
                <p className="eyebrow">Perfil</p>
                <h2>{plan.name}</h2>
                <p>{plan.subtitle}</p>
                <ul className="inline-list">
                  <li>{plan.goal}</li>
                  <li>{plan.cardio}</li>
                </ul>
              </div>
              <button type="button" className="primary-button" onClick={() => onPick(profileKey)}>
                Entrar como {plan.name.toLowerCase()}
              </button>
            </article>
          );
        })}
      </section>
    </section>
  );
}

export default function App() {
  const [data, setData] = useState(() => loadStoredData());
  const [screen, setScreen] = useState(() => getInitialScreen(loadStoredData()));
  const [draft, setDraft] = useState(null);
  const [draftDayKey, setDraftDayKey] = useState("dia1");
  const [flowStep, setFlowStep] = useState("cardio");
  const [exerciseIndex, setExerciseIndex] = useState(0);
  const [energyScore, setEnergyScore] = useState("7");
  const [sessionNotes, setSessionNotes] = useState("");
  const [flashMessage, setFlashMessage] = useState("");
  const [cardio, setCardio] = useState({ modeId: "cinta", minutes: 20, remainingSeconds: 1200, isRunning: false });

  const athleteKey = data.activeProfile;
  const profile = athleteKey ? data.profiles[athleteKey] : null;
  const plan = athleteKey ? plans[athleteKey] : null;
  const ActiveProfileIcon = athleteKey ? profileIcons[athleteKey] ?? Dumbbell : Dumbbell;
  const dayKey = profile?.selectedDay ?? "dia1";

  useEffect(() => saveStoredData(data), [data]);

  useEffect(() => {
    if (!flashMessage) return undefined;
    const timeoutId = window.setTimeout(() => setFlashMessage(""), 2800);
    return () => window.clearTimeout(timeoutId);
  }, [flashMessage]);

  useEffect(() => {
    if (!athleteKey || !profile) {
      setScreen("access");
      setDraft(null);
      return;
    }
    setDraft(buildDraft(profile));
    setDraftDayKey(profile.selectedDay ?? "dia1");
    if (!profile.onboardingCompleted) setScreen("onboarding");
  }, [athleteKey]);

  useEffect(() => {
    if (!profile) return;
    const minutes = normalizeMinutes(profile.cardioMinutes);
    setCardio({ modeId: profile.cardioMode, minutes, remainingSeconds: minutes * 60, isRunning: false });
    setFlowStep("cardio");
    setExerciseIndex(0);
    setEnergyScore("7");
    setSessionNotes("");
  }, [athleteKey, dayKey, profile?.cardioMode, profile?.cardioMinutes]);

  useEffect(() => {
    if (!cardio.isRunning) return undefined;
    const intervalId = window.setInterval(() => {
      setCardio((current) => {
        if (!current.isRunning) return current;
        if (current.remainingSeconds <= 1) return { ...current, remainingSeconds: 0, isRunning: false };
        return { ...current, remainingSeconds: current.remainingSeconds - 1 };
      });
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [cardio.isRunning]);

  const exercises = useMemo(() => (!athleteKey || !profile ? [] : getConfiguredExercises(profile, athleteKey, dayKey)), [athleteKey, dayKey, profile]);
  const sessions = useMemo(() => (!athleteKey ? [] : data.sessions.filter((item) => item.athlete === athleteKey).slice().reverse()), [athleteKey, data.sessions]);
  const metrics = useMemo(() => getAthleteInsights(sessions), [sessions]);
  const previousEntryMap = useMemo(() => buildPreviousEntryMap(sessions), [sessions]);

  const completion = useMemo(() => {
    if (!athleteKey) return { completed: 0, total: 0, percent: 0 };
    const allSets = exercises.flatMap((exercise) => data.athletes[athleteKey].days[dayKey][exercise.id].sets);
    const completed = allSets.filter((set) => set.completed).length;
    const total = allSets.length;
    return { completed, total, percent: total ? Math.round((completed / total) * 100) : 0 };
  }, [athleteKey, data.athletes, dayKey, exercises]);

  const readyCount = useMemo(() => {
    if (!athleteKey) return 0;
    return exercises.filter((exercise) => {
      const state = data.athletes[athleteKey].days[dayKey][exercise.id];
      return getProgressionAdvice(exercise, state).tone === "success";
    }).length;
  }, [athleteKey, data.athletes, dayKey, exercises]);

  const currentExercise = flowStep === "exercise" ? exercises[exerciseIndex] : null;
  const currentState = athleteKey && currentExercise ? data.athletes[athleteKey].days[dayKey][currentExercise.id] : null;
  const totalSteps = exercises.length + 2;
  const currentStep = flowStep === "cardio" ? 1 : flowStep === "exercise" ? exerciseIndex + 2 : totalSteps;

  function openSessionFor(profileKey) {
    const nextProfile = data.profiles[profileKey];
    setData((previous) => ({ ...previous, activeProfile: profileKey }));
    setDraft(buildDraft(nextProfile));
    setDraftDayKey(nextProfile.selectedDay ?? "dia1");
    setScreen(nextProfile.onboardingCompleted ? "session" : "onboarding");
  }

  function updateExerciseState(exerciseId, updater) {
    if (!athleteKey) return;
    setData((previous) => {
      const next = cloneData(previous);
      const state = next.athletes[athleteKey].days[dayKey][exerciseId];
      updater(state);
      state.updatedAt = formatTimestamp();
      return next;
    });
  }

  function saveOnboarding() {
    if (!athleteKey || !draft) return;
    const normalizedDraft = normalizeDraft(draft, athleteKey);
    setData((previous) => {
      const next = cloneData(previous);
      const nextProfile = next.profiles[athleteKey];
      const isFirstTime = !nextProfile.onboardingCompleted;
      nextProfile.onboardingCompleted = true;
      nextProfile.selectedDay = draftDayKey;
      nextProfile.cardioMode = normalizedDraft.cardioMode;
      nextProfile.cardioMinutes = normalizedDraft.cardioMinutes;
      nextProfile.exerciseConfigs = normalizedDraft.exerciseConfigs;
      if (isFirstTime) initializeProfileState(next, athleteKey);
      return next;
    });
    setScreen("session");
    setFlashMessage("Onboarding guardado.");
  }

  function saveSession() {
    if (!athleteKey || completion.completed === 0) {
      setFlashMessage("Marca al menos una serie antes de guardar.");
      return;
    }
    const performedAt = new Date().toISOString();
    const cardioMinutesDone = Math.round((cardio.minutes * 60 - cardio.remainingSeconds) / 60);
    setData((previous) => {
      const next = cloneData(previous);
      next.sessions.push({
        id: crypto.randomUUID(),
        athlete: athleteKey,
        day: dayKey,
        performedAt,
        dateLabel: formatTimestamp(performedAt),
        cardioMode: cardio.modeId,
        cardioMinutes: cardioMinutesDone,
        cardioTargetMinutes: cardio.minutes,
        energyScore: Number(energyScore) || 0,
        sessionNotes,
        completionPercent: completion.percent,
        exercises: exercises.map((exercise) => {
          const state = next.athletes[athleteKey].days[dayKey][exercise.id];
          const recommendation = getProgressionAdvice(exercise, state);
          return {
            exerciseId: exercise.id,
            exerciseName: exercise.name,
            currentWeightKg: state.currentWeightKg,
            recommendedNextWeightKg: recommendation.nextWeightKg,
            advice: recommendation.label,
            category: exercise.category,
            notes: state.notes,
            sets: state.sets
          };
        })
      });
      resetDayState(next, athleteKey, dayKey, exercises);
      return next;
    });
    setFlashMessage("Sesion guardada.");
  }

  function clearHistory() {
    if (!athleteKey) return;
    if (!window.confirm("Se borrara el historial local. Continuar?")) return;
    setData((previous) => ({ ...previous, sessions: previous.sessions.filter((item) => item.athlete !== athleteKey) }));
    setFlashMessage("Historial eliminado.");
  }

  function resetDay() {
    if (!athleteKey) return;
    if (!window.confirm("Se reiniciara el dia actual. Continuar?")) return;
    setData((previous) => {
      const next = cloneData(previous);
      resetDayState(next, athleteKey, dayKey, exercises);
      return next;
    });
    setFlashMessage("Dia reiniciado.");
  }

  const stepTitle = flowStep === "cardio" ? "Cardio primero" : flowStep === "exercise" ? `Ejercicio ${exerciseIndex + 1}` : "Cerrar y guardar";

  return (
    <div className="app-shell">
      <div className="app-glow glow-one" />
      <div className="app-glow glow-two" />
      <main className="mobile-shell">
        {screen === "access" ? <ScreenAccess onPick={openSessionFor} /> : null}

        {screen === "onboarding" && plan && draft ? (
          <section className="app-stack">
            <section className="surface hero-card compact-hero">
              <div className="hero-topline"><span className="status-pill status-pill-strong">Onboarding</span><span className="status-pill">{profile?.onboardingCompleted ? "Editar base" : "Primera vez"}</span></div>
              <h1>Ajusta reps y peso inicial</h1>
              <p className="hero-copy">Deja el cardio y las referencias de salida listos antes de entrenar.</p>
            </section>
            <section className="surface">
              <div className="section-head"><h2>Cardio por defecto</h2><p>Siempre sera el primer paso.</p></div>
              <div className="choice-grid">{cardioOptions.map((option) => { const Icon = option.icon; return <button key={option.id} type="button" className={draft.cardioMode === option.id ? "choice-card active" : "choice-card"} onClick={() => setDraft((current) => ({ ...current, cardioMode: option.id }))}><Icon size={18} /><strong>{option.label}</strong><span>{option.description}</span></button>; })}</div>
              <div className="minutes-row">{[20, 25, 30].map((minutes) => <button key={minutes} type="button" className={Number(draft.cardioMinutes) === minutes ? "chip-button active" : "chip-button"} onClick={() => setDraft((current) => ({ ...current, cardioMinutes: String(minutes) }))}>{minutes} min</button>)}<label className="field"><span>Otro valor</span><input type="number" min="5" max="90" value={draft.cardioMinutes} onChange={(event) => setDraft((current) => ({ ...current, cardioMinutes: event.target.value }))} /></label></div>
            </section>
            <section className="surface">
              <div className="section-head"><h2>Referencias base</h2><p>Edita ambos dias desde el movil.</p></div>
              <div className="day-switcher">{Object.keys(plan.days).map((itemDayKey) => <button key={itemDayKey} type="button" className={draftDayKey === itemDayKey ? "day-button active" : "day-button"} onClick={() => setDraftDayKey(itemDayKey)}>{dayLabels[itemDayKey]}</button>)}</div>
              <div className="onboarding-list">{plan.days[draftDayKey].map((exercise) => { const config = draft.exerciseConfigs[draftDayKey][exercise.id]; return <article key={exercise.id} className="onboarding-row"><div className="card-copy"><strong>{exercise.name}</strong><span>{exercise.machine}</span></div><div className="field-grid field-grid-tight"><label className="field"><span>Reps</span><input type="text" value={config.reps} onChange={(event) => setDraft((current) => ({ ...current, exerciseConfigs: { ...current.exerciseConfigs, [draftDayKey]: { ...current.exerciseConfigs[draftDayKey], [exercise.id]: { ...current.exerciseConfigs[draftDayKey][exercise.id], reps: event.target.value } } } }))} /></label><label className="field"><span>Peso inicial</span><input type="number" min="0" step="2.5" value={config.startWeightKg} onChange={(event) => setDraft((current) => ({ ...current, exerciseConfigs: { ...current.exerciseConfigs, [draftDayKey]: { ...current.exerciseConfigs[draftDayKey], [exercise.id]: { ...current.exerciseConfigs[draftDayKey][exercise.id], startWeightKg: event.target.value } } } }))} /></label></div></article>; })}</div>
            </section>
            <div className="step-actions"><button type="button" className="ghost-button" onClick={() => setScreen(profile?.onboardingCompleted ? "session" : "access")}><ChevronLeft size={18} />Volver</button><button type="button" className="primary-button" onClick={saveOnboarding}><Save size={18} />Guardar onboarding</button></div>
          </section>
        ) : null}

        {screen === "session" && plan && profile ? (
          <section className="app-stack">
            <section className="surface hero-card compact-hero">
              <div className="header-row"><div className="profile-badge"><ActiveProfileIcon size={18} /><span>{plan.name}</span></div><button type="button" className="ghost-button small-button" onClick={() => { setData((previous) => ({ ...previous, activeProfile: null })); setScreen("access"); }}><LogOut size={16} />Cambiar</button></div>
              <h1>{plan.goal}</h1>
              <p className="hero-copy">{plan.summary}</p>
              <div className="toolbar-row"><button type="button" className="secondary-button small-button" onClick={() => { setDraft(buildDraft(profile)); setDraftDayKey(dayKey); setScreen("onboarding"); }}><Settings2 size={16} />Ajustes base</button><button type="button" className="secondary-button small-button" onClick={() => setScreen("history")}><History size={16} />Historial</button></div>
            </section>
            <section className="overview-grid"><article className="surface metric-card"><p className="eyebrow">Hoy</p><strong>{completion.percent}%</strong><span>{completion.completed} de {completion.total} series</span></article><article className="surface metric-card"><p className="eyebrow">Cardio</p><strong>{metrics.totalCardio} min</strong><span>{metrics.totalSessions} sesiones</span></article><article className="surface metric-card"><p className="eyebrow">Progreso</p><strong>{readyCount}</strong><span>listas para subir</span></article></section>
            <section className="surface"><div className="section-head section-head-inline"><div><h2>{stepTitle}</h2><p>Paso {currentStep} de {totalSteps}</p></div><strong>{Math.round((currentStep / totalSteps) * 100)}%</strong></div><div className="progress-bar"><span style={{ width: `${Math.round((currentStep / totalSteps) * 100)}%` }} /></div><div className="day-switcher">{Object.keys(plan.days).map((itemDayKey) => <button key={itemDayKey} type="button" className={dayKey === itemDayKey ? "day-button active" : "day-button"} onClick={() => setData((previous) => { const next = cloneData(previous); next.profiles[athleteKey].selectedDay = itemDayKey; return next; })}>{dayLabels[itemDayKey]}</button>)}</div></section>
            {flowStep === "cardio" ? <section className="surface session-card"><div className="session-head"><div><p className="eyebrow">Paso 1</p><h2>Primero cardio</h2></div><div className="icon-pill">{(() => { const active = cardioOptions.find((item) => item.id === cardio.modeId) ?? cardioOptions[0]; const Icon = active.icon; return <><Icon size={18} /><span>{active.label}</span></>; })()}</div></div><div className="choice-grid">{cardioOptions.map((option) => { const Icon = option.icon; return <button key={option.id} type="button" className={cardio.modeId === option.id ? "choice-card active" : "choice-card"} onClick={() => setCardio((current) => ({ ...current, modeId: option.id, isRunning: false }))}><Icon size={18} /><strong>{option.label}</strong><span>{option.description}</span></button>; })}</div><div className="minutes-row">{[20, 25, 30].map((minutes) => <button key={minutes} type="button" className={cardio.minutes === minutes ? "chip-button active" : "chip-button"} onClick={() => setCardio((current) => ({ ...current, minutes, remainingSeconds: minutes * 60, isRunning: false }))}>{minutes} min</button>)}</div><div className="timer-shell"><Clock3 size={18} /><strong>{formatTimer(cardio.remainingSeconds)}</strong><span>{formatTimer(cardio.minutes * 60 - cardio.remainingSeconds)} completados</span></div><div className="step-actions"><button type="button" className="secondary-button" onClick={() => setCardio((current) => ({ ...current, isRunning: !current.isRunning }))}>{cardio.isRunning ? <Pause size={18} /> : <Play size={18} />}{cardio.isRunning ? "Pausar" : "Iniciar"}</button><button type="button" className="ghost-button" onClick={() => setCardio((current) => ({ ...current, remainingSeconds: current.minutes * 60, isRunning: false }))}><RotateCcw size={18} />Reiniciar</button><button type="button" className="primary-button" onClick={() => { setFlowStep("exercise"); setExerciseIndex(0); }}>Siguiente paso<ChevronRight size={18} /></button></div></section> : null}
            {flowStep === "exercise" && currentExercise && currentState ? <section className="surface session-card"><div className="session-head"><div><p className="eyebrow">Fuerza</p><h2>{currentExercise.name}</h2></div><div className="icon-pill">{(() => { const Icon = categoryIcons[currentExercise.category] ?? Dumbbell; return <><Icon size={18} /><span>{exerciseIndex + 1} / {exercises.length}</span></>; })()}</div></div><div className="pill-row"><span className="status-pill status-pill-strong">{currentExercise.category}</span><span className="status-pill">{currentExercise.sets} series</span><span className="status-pill">{currentExercise.reps} reps</span><span className="status-pill">{currentState.sets.filter((set) => set.completed).length} hechas</span></div><div className="detail-grid"><article className="detail-card"><p className="eyebrow">Maquina</p><strong>{currentExercise.machine}</strong></article><article className="detail-card"><p className="eyebrow">Como hacerlo</p><strong>{currentExercise.instructions}</strong></article></div>{previousEntryMap[currentExercise.id] ? <article className="detail-card detail-card-muted"><p className="eyebrow">Ultima referencia</p><strong>{previousEntryMap[currentExercise.id].dateLabel} · {previousEntryMap[currentExercise.id].currentWeightKg} kg · sugerido {previousEntryMap[currentExercise.id].recommendedNextWeightKg} kg</strong></article> : null}<div className="field-grid"><label className="field"><span>Peso actual</span><input type="number" min="0" step="2.5" value={currentState.currentWeightKg} onChange={(event) => updateExerciseState(currentExercise.id, (draftState) => { draftState.currentWeightKg = Number(event.target.value || 0); })} /></label><label className="field"><span>Nota</span><input type="text" value={currentState.notes} placeholder="Ej. bajar ritmo o subir asiento" onChange={(event) => updateExerciseState(currentExercise.id, (draftState) => { draftState.notes = event.target.value; })} /></label></div><div className="toolbar-row"><button type="button" className="secondary-button small-button" onClick={() => updateExerciseState(currentExercise.id, (draftState) => { const targetReps = getRangeMidpoint(currentExercise.reps); draftState.sets = draftState.sets.map((set) => ({ ...set, reps: String(targetReps), rir: String(draftState.targetRir), completed: true })); })}>Objetivo rapido</button><button type="button" className="ghost-button small-button" onClick={() => updateExerciseState(currentExercise.id, (draftState) => { const fresh = createExerciseState(currentExercise); draftState.currentWeightKg = fresh.currentWeightKg; draftState.notes = ""; draftState.sets = fresh.sets; })}>Limpiar</button></div><div className="set-list">{currentState.sets.map((set, index) => <article key={set.setNumber} className="set-card"><div className="set-head"><strong>Serie {set.setNumber}</strong><label className="checkbox-row"><input type="checkbox" checked={set.completed} onChange={(event) => updateExerciseState(currentExercise.id, (draftState) => { draftState.sets[index].completed = event.target.checked; })} /><span>Hecha</span></label></div><div className="field-grid field-grid-tight"><label className="field"><span>Reps</span><input type="number" value={set.reps} onChange={(event) => updateExerciseState(currentExercise.id, (draftState) => { draftState.sets[index].reps = event.target.value; })} /></label><label className="field"><span>RIR</span><input type="number" value={set.rir} onChange={(event) => updateExerciseState(currentExercise.id, (draftState) => { draftState.sets[index].rir = event.target.value; })} /></label></div></article>)}</div>{(() => { const recommendation = getProgressionAdvice(currentExercise, currentState); return <article className={`coach-card coach-card-${recommendation.tone}`}><div><p className="eyebrow">Siguiente carga</p><h3>{recommendation.label}</h3><p className="hero-copy">{recommendation.reason}</p></div><div className="coach-side"><strong>{recommendation.nextWeightKg} kg</strong><button type="button" className="secondary-button small-button" onClick={() => updateExerciseState(currentExercise.id, (draftState) => { draftState.currentWeightKg = recommendation.nextWeightKg; })}>Aplicar</button></div></article>; })()}<div className="step-actions"><button type="button" className="ghost-button" onClick={() => { if (exerciseIndex === 0) setFlowStep("cardio"); else setExerciseIndex((current) => current - 1); }}><ChevronLeft size={18} />Anterior</button><button type="button" className="primary-button" onClick={() => { if (exerciseIndex === exercises.length - 1) setFlowStep("summary"); else setExerciseIndex((current) => current + 1); }}>{exerciseIndex === exercises.length - 1 ? "Ir al cierre" : "Siguiente ejercicio"}<ChevronRight size={18} /></button></div></section> : null}
            {flowStep === "summary" ? <section className="surface session-card"><div className="session-head"><div><p className="eyebrow">Final</p><h2>Guarda la sesion</h2></div><div className="icon-pill"><CheckCircle2 size={18} /><span>Resumen</span></div></div><div className="detail-grid"><article className="detail-card"><p className="eyebrow">Series</p><strong>{completion.completed} de {completion.total}</strong></article><article className="detail-card"><p className="eyebrow">Cardio hecho</p><strong>{formatTimer(cardio.minutes * 60 - cardio.remainingSeconds)}</strong></article></div><div className="section-head"><h2>Energia</h2><p>Marca rapido como te has sentido hoy.</p></div><div className="energy-row">{Array.from({ length: 10 }, (_, index) => { const value = String(index + 1); return <button key={value} type="button" className={energyScore === value ? "energy-chip active" : "energy-chip"} onClick={() => setEnergyScore(value)}>{value}</button>; })}</div><label className="field"><span>Notas de sesion</span><textarea value={sessionNotes} placeholder="Ej. cardio comodo y prensa muy bien" onChange={(event) => setSessionNotes(event.target.value)} /></label><div className="step-actions"><button type="button" className="ghost-button" onClick={() => setFlowStep("exercise")}><ChevronLeft size={18} />Volver</button><button type="button" className="secondary-button" onClick={resetDay}><RotateCcw size={18} />Reiniciar dia</button><button type="button" className="primary-button" onClick={saveSession}><Save size={18} />Guardar sesion</button></div></section> : null}
          </section>
        ) : null}

        {screen === "history" && plan ? (
          <section className="app-stack">
            <section className="surface hero-card compact-hero"><div className="header-row"><div className="profile-badge"><ActiveProfileIcon size={18} /><span>{plan.name}</span></div><button type="button" className="ghost-button small-button" onClick={() => setScreen("session")}><ChevronLeft size={16} />Volver</button></div><h1>Historial y constancia</h1><p className="hero-copy">Aqui ves cardio, energia y sesiones guardadas desde el movil.</p></section>
            <section className="overview-grid"><article className="surface metric-card"><p className="eyebrow">Sesiones</p><strong>{metrics.totalSessions}</strong><span>guardadas</span></article><article className="surface metric-card"><p className="eyebrow">Ultimos 7 dias</p><strong>{metrics.sessionsLast7Days}</strong><span>entrenamientos</span></article><article className="surface metric-card"><p className="eyebrow">Energia media</p><strong>{metrics.averageEnergy}</strong><span>sobre 10</span></article></section>
            <section className="surface"><div className="section-head section-head-inline"><div><h2>Sesiones guardadas</h2><p>De mas reciente a mas antigua.</p></div><button type="button" className="ghost-button small-button" onClick={clearHistory}>Borrar historial</button></div><div className="history-list">{sessions.length === 0 ? <article className="empty-card"><strong>Aun no hay sesiones guardadas.</strong><p>Cuando cierres la primera, aparecera aqui.</p></article> : sessions.map((session) => <article key={session.id} className="history-card"><div className="history-head"><div><strong>{session.dateLabel}</strong><span>{dayLabels[session.day] ?? session.day}</span></div><span className="status-pill">{session.completionPercent}%</span></div><div className="history-meta"><span><CalendarDays size={14} /> {session.cardioMinutes} min</span><span><Flame size={14} /> energia {session.energyScore || "—"}/10</span><span><Clock3 size={14} /> {session.cardioMode}</span></div>{session.sessionNotes ? <p className="history-note">{session.sessionNotes}</p> : null}<div className="history-exercise-list">{session.exercises.slice(0, 4).map((exercise) => <div key={exercise.exerciseId} className="history-exercise"><strong>{exercise.exerciseName}</strong><span>{exercise.currentWeightKg} kg · {exercise.advice}</span></div>)}</div></article>)}</div></section>
          </section>
        ) : null}

        {flashMessage ? <div className="toast">{flashMessage}</div> : null}
      </main>
    </div>
  );
}
