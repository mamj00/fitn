import { useEffect, useState } from "react";
import {
  Activity,
  ArrowUp,
  Bike,
  CalendarDays,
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
  Sparkles,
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
  loadStoredData,
  saveStoredData,
  syncProfileWithConfig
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
  Gluteo: Target,
  Brazo: Dumbbell
};

const profileIcons = {
  mujer: Venus,
  hombre: Mars
};

const dayLabels = {
  dia1: "Dia 1",
  dia2: "Dia 2"
};

function cloneData(data) {
  return structuredClone(data);
}

function getInitialScreen(data) {
  if (!data.activeProfile) {
    return "access";
  }

  return data.profiles[data.activeProfile]?.onboardingCompleted ? "session" : "onboarding";
}

function normalizeMinutes(value) {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return 20;
  }

  return Math.min(90, Math.max(5, Math.round(numericValue)));
}

function formatTimer(totalSeconds) {
  const safeSeconds = Math.max(0, totalSeconds);
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function buildDraft(profile) {
  const exerciseConfigs = {};

  for (const [dayKey, exercises] of Object.entries(profile.exerciseConfigs)) {
    exerciseConfigs[dayKey] = {};

    for (const [exerciseId, config] of Object.entries(exercises)) {
      exerciseConfigs[dayKey][exerciseId] = {
        reps: config.reps,
        startWeightKg: String(config.startWeightKg),
        enabled: config.enabled !== false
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
      const nextConfig = draft.exerciseConfigs?.[dayKey]?.[exercise.id];

      normalized.exerciseConfigs[dayKey][exercise.id] = {
        reps: nextConfig?.reps?.trim() || exercise.reps,
        startWeightKg: Math.max(0, Number(nextConfig?.startWeightKg ?? exercise.startWeightKg) || exercise.startWeightKg),
        enabled: nextConfig?.enabled !== false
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
    resetDayState(
      nextData,
      athleteKey,
      dayKey,
      getConfiguredExercises(nextData.profiles[athleteKey], athleteKey, dayKey, { includeDisabled: true })
    );
  });
}

function countEnabledExercises(dayExercises, draft, dayKey) {
  return dayExercises.filter((exercise) => draft.exerciseConfigs[dayKey][exercise.id].enabled !== false).length;
}

function getCompletion(exercises, dayState) {
  let totalSets = 0;
  let completedSets = 0;
  let completedExercises = 0;

  exercises.forEach((exercise) => {
    const state = dayState?.[exercise.id];
    const setsDone = state?.sets?.filter((set) => set.completed).length ?? 0;
    totalSets += exercise.sets;
    completedSets += setsDone;

    if (setsDone === exercise.sets) {
      completedExercises += 1;
    }
  });

  return {
    totalSets,
    completedSets,
    completedExercises,
    totalExercises: exercises.length,
    completionPercent: totalSets ? Math.round((completedSets / totalSets) * 100) : 0
  };
}

function isExerciseTouched(state) {
  if (!state) {
    return false;
  }

  return state.sets.some((set) => set.completed || set.reps || set.rir) || Boolean(state.notes?.trim());
}

function getCardioDoneMinutes(targetMinutes, secondsLeft) {
  const totalSeconds = targetMinutes * 60;
  const elapsedSeconds = Math.max(0, totalSeconds - secondsLeft);
  return Math.max(0, Math.min(targetMinutes, Math.round(elapsedSeconds / 60)));
}

function AccessScreen({ onPick }) {
  return (
    <section className="app-stack">
      <section className="surface hero-card">
        <div className="hero-topline">
          <span className="status-pill status-pill-strong">Fitn movil</span>
          <span className="status-pill">Login sin password</span>
        </div>

        <h1>Elige perfil y entra en un toque</h1>
        <p className="hero-copy">
          Cada perfil trae una seleccion distinta de maquinas y el onboarding te deja apagar las que no existan en tu
          gym.
        </p>
      </section>

      <section className="profile-grid">
        {Object.entries(plans).map(([profileKey, plan]) => {
          const Icon = profileIcons[profileKey] ?? Dumbbell;
          const totalExercises = Object.values(plan.days).flat().length;

          return (
            <article key={profileKey} className="surface profile-card">
              <div className="profile-icon">
                <Icon size={22} />
              </div>

              <div className="card-copy">
                <p className="eyebrow">Perfil</p>
                <h2>{plan.name}</h2>
                <p>{plan.subtitle}</p>
                <ul className="inline-list">
                  <li>{plan.goal}</li>
                  <li>{totalExercises} maquinas configurables entre los dos dias.</li>
                  <li>{plan.onboardingTip}</li>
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

function OnboardingExerciseCard({ exercise, config, onChange }) {
  const CategoryIcon = categoryIcons[exercise.category] ?? Dumbbell;
  const isEnabled = config.enabled !== false;

  return (
    <article className={`onboarding-row ${isEnabled ? "" : "onboarding-row-disabled"}`.trim()}>
      <div className="onboarding-head">
        <div className="card-copy">
          <div className="pill-row">
            <span className="icon-pill">
              <CategoryIcon size={15} />
              {exercise.category}
            </span>
            <span className={`status-pill-soft ${exercise.priority === "base" ? "status-pill-soft-brand" : ""}`}>
              {exercise.priority === "base" ? "Base" : "Opcional"}
            </span>
          </div>
          <h3>{exercise.name}</h3>
          <p>{exercise.machine}</p>
          <p className="machine-line">{exercise.onboardingNote}</p>
        </div>

        <button
          type="button"
          className={`toggle-button ${isEnabled ? "is-enabled" : "is-disabled"}`}
          onClick={() => onChange({ ...config, enabled: !isEnabled })}
        >
          {isEnabled ? "Activa" : "Oculta"}
        </button>
      </div>

      <div className="field-grid field-grid-tight">
        <label className="field">
          <span>Reps objetivo</span>
          <input
            type="text"
            value={config.reps}
            onChange={(event) => onChange({ ...config, reps: event.target.value })}
            placeholder={exercise.reps}
          />
        </label>

        <label className="field">
          <span>Peso inicial (kg)</span>
          <input
            type="number"
            min="0"
            step="2.5"
            value={config.startWeightKg}
            onChange={(event) => onChange({ ...config, startWeightKg: event.target.value })}
            placeholder={String(exercise.startWeightKg)}
          />
        </label>
      </div>
    </article>
  );
}

function OnboardingScreen({
  athleteKey,
  plan,
  draft,
  selectedDay,
  onDayChange,
  onDraftCardioMode,
  onDraftCardioMinutes,
  onDraftExerciseChange,
  onSave,
  onExit,
  canExit
}) {
  const dayExercises = plans[athleteKey].days[selectedDay];
  const activeCount = countEnabledExercises(dayExercises, draft, selectedDay);
  const hiddenCount = dayExercises.length - activeCount;
  const baseExercises = dayExercises.filter((exercise) => exercise.priority === "base");
  const optionalExercises = dayExercises.filter((exercise) => exercise.priority === "optional");
  const totalActive = Object.entries(plans[athleteKey].days).reduce((total, [dayKey, exercises]) => {
    return total + countEnabledExercises(exercises, draft, dayKey);
  }, 0);

  return (
    <section className="app-stack">
      <section className="surface hero-card compact-hero">
        <div className="hero-topline">
          <span className="status-pill status-pill-strong">Onboarding</span>
          <span className="status-pill">{plan.name}</span>
        </div>
        <h1>Configura tu gym real</h1>
        <p className="hero-copy">
          Enciende solo las maquinas que si existen. Las ocultas desaparecen de la sesion y no te frenan cuando
          entrenas desde el movil.
        </p>
      </section>

      <section className="surface">
        <div className="section-head">
          <p className="eyebrow">Cardio y dias</p>
          <h2>Arranca fino antes de guardar</h2>
          <p>{plan.onboardingTip}</p>
        </div>

        <div className="overview-grid">
          <article className="metric-card">
            <span>Maquinas activas</span>
            <strong>{totalActive}</strong>
            <p>Entre los dos dias, solo veras las que estan activadas.</p>
          </article>
          <article className="metric-card">
            <span>Cardio por defecto</span>
            <strong>{normalizeMinutes(draft.cardioMinutes)} min</strong>
            <p>{plan.cardio}</p>
          </article>
          <article className="metric-card">
            <span>Dia actual</span>
            <strong>
              {activeCount} activas / {hiddenCount} ocultas
            </strong>
            <p>Puedes ajustar un dia y luego pasar al otro sin perder nada.</p>
          </article>
        </div>

        <div className="section-head section-head-tight">
          <p className="eyebrow">Cardio inicial</p>
          <h3>Elige maquina y minutos</h3>
        </div>

        <div className="choice-grid">
          {cardioOptions.map((option) => {
            const Icon = option.icon;
            const isActive = draft.cardioMode === option.id;

            return (
              <button
                key={option.id}
                type="button"
                className={`choice-card ${isActive ? "active" : ""}`}
                onClick={() => onDraftCardioMode(option.id)}
              >
                <span className="icon-pill">
                  <Icon size={16} />
                  {option.label}
                </span>
                <strong>{option.label}</strong>
                <span>{option.description}</span>
              </button>
            );
          })}
        </div>

        <div className="minutes-row">
          {[20, 25, 30].map((minutes) => (
            <button
              key={minutes}
              type="button"
              className={`chip-button ${normalizeMinutes(draft.cardioMinutes) === minutes ? "active" : ""}`}
              onClick={() => onDraftCardioMinutes(minutes)}
            >
              {minutes} min
            </button>
          ))}
        </div>
      </section>

      <section className="surface">
        <div className="section-head">
          <p className="eyebrow">Maquinas por dia</p>
          <h2>{dayLabels[selectedDay]}</h2>
          <p>Activa lo que si tienes en el gym y deja apagado lo que no exista o no uses.</p>
        </div>

        <div className="day-switcher">
          {Object.keys(plans[athleteKey].days).map((dayKey) => (
            <button
              key={dayKey}
              type="button"
              className={`day-button ${dayKey === selectedDay ? "active" : ""}`}
              onClick={() => onDayChange(dayKey)}
            >
              {dayLabels[dayKey]}
            </button>
          ))}
        </div>

        <div className="section-head section-head-tight">
          <p className="eyebrow">Bloque principal</p>
          <h3>Maquinas base</h3>
        </div>
        <div className="onboarding-list">
          {baseExercises.map((exercise) => (
            <OnboardingExerciseCard
              key={exercise.id}
              exercise={exercise}
              config={draft.exerciseConfigs[selectedDay][exercise.id]}
              onChange={(value) => onDraftExerciseChange(selectedDay, exercise.id, value)}
            />
          ))}
        </div>

        <div className="section-head section-head-tight">
          <p className="eyebrow">Extras</p>
          <h3>Activa opcionales si tu gym los tiene</h3>
        </div>
        <div className="onboarding-list">
          {optionalExercises.map((exercise) => (
            <OnboardingExerciseCard
              key={exercise.id}
              exercise={exercise}
              config={draft.exerciseConfigs[selectedDay][exercise.id]}
              onChange={(value) => onDraftExerciseChange(selectedDay, exercise.id, value)}
            />
          ))}
        </div>
      </section>

      <section className="step-actions">
        <button type="button" className="secondary-button" onClick={onExit}>
          {canExit ? "Volver a la sesion" : "Cambiar perfil"}
        </button>
        <button type="button" className="primary-button" onClick={onSave}>
          Guardar onboarding
        </button>
      </section>
    </section>
  );
}

function SessionHeader({
  plan,
  profile,
  dayKey,
  activeCount,
  disabledCount,
  onDayChange,
  onOpenHistory,
  onOpenOnboarding,
  onLogout
}) {
  const ProfileIcon = profileIcons[plan.slug] ?? Dumbbell;

  return (
    <section className="surface hero-card compact-hero">
      <div className="header-row">
        <div className="card-copy">
          <div className="hero-topline">
            <span className="status-pill status-pill-strong">
              <ProfileIcon size={15} />
              {plan.name}
            </span>
            <span className="status-pill">{dayLabels[dayKey]}</span>
          </div>
          <h1>Rutina guiada paso a paso</h1>
          <p className="hero-copy">
            {activeCount} maquinas activas ahora mismo y {disabledCount} ocultas para adaptarse a tu gym real.
          </p>
        </div>
      </div>

      <div className="day-switcher">
        {Object.keys(plans[plan.slug].days).map((nextDay) => (
          <button
            key={nextDay}
            type="button"
            className={`day-button ${nextDay === dayKey ? "active" : ""}`}
            onClick={() => onDayChange(nextDay)}
          >
            {dayLabels[nextDay]}
          </button>
        ))}
      </div>

      <div className="toolbar-row">
        <button type="button" className="ghost-button small-button" onClick={onOpenOnboarding}>
          <Settings2 size={16} />
          Ajustar gym
        </button>
        <button type="button" className="ghost-button small-button" onClick={onOpenHistory}>
          <History size={16} />
          Historial
        </button>
        <button type="button" className="ghost-button small-button" onClick={onLogout}>
          <LogOut size={16} />
          Salir
        </button>
      </div>

      <div className="pill-row">
        <span className="status-pill-soft status-pill-soft-brand">{profile.cardioMinutes} min de cardio inicial</span>
        <span className="status-pill-soft">{plan.goal}</span>
      </div>
    </section>
  );
}

function SessionProgress({ currentStep, totalSteps, currentLabel, completionPercent }) {
  const safeCurrent = Math.min(totalSteps, Math.max(1, currentStep));
  const width = totalSteps ? (safeCurrent / totalSteps) * 100 : 0;

  return (
    <section className="surface session-card">
      <div className="header-row">
        <div className="card-copy">
          <p className="eyebrow">Paso actual</p>
          <h3>{currentLabel}</h3>
          <p>
            Paso {safeCurrent} de {totalSteps}. La fuerza del dia va al {completionPercent}% completado.
          </p>
        </div>
        <span className="icon-pill">
          <Sparkles size={16} />
          Next step
        </span>
      </div>

      <div className="progress-bar">
        <span style={{ width: `${width}%` }} />
      </div>
    </section>
  );
}

function CardioStep({
  cardioMode,
  cardioMinutes,
  cardioSecondsLeft,
  cardioRunning,
  cardioDoneMinutes,
  hasExercises,
  onChangeMode,
  onChangeMinutes,
  onToggleTimer,
  onResetTimer,
  onNext
}) {
  return (
    <section className="app-stack">
      <section className="surface session-card">
        <div className="section-head">
          <p className="eyebrow">Paso 1</p>
          <h2>Cardio antes de las maquinas</h2>
          <p>Empieza con 20-30 minutos a ritmo comodo y luego pasa al siguiente paso.</p>
        </div>

        <div className="choice-grid">
          {cardioOptions.map((option) => {
            const Icon = option.icon;
            const isActive = cardioMode === option.id;

            return (
              <button
                key={option.id}
                type="button"
                className={`choice-card ${isActive ? "active" : ""}`}
                onClick={() => onChangeMode(option.id)}
              >
                <span className="icon-pill">
                  <Icon size={16} />
                  {option.label}
                </span>
                <strong>{option.label}</strong>
                <span>{option.description}</span>
              </button>
            );
          })}
        </div>

        <div className="minutes-row">
          {[20, 25, 30].map((minutes) => (
            <button
              key={minutes}
              type="button"
              className={`chip-button ${cardioMinutes === minutes ? "active" : ""}`}
              onClick={() => onChangeMinutes(minutes)}
            >
              {minutes} min
            </button>
          ))}
        </div>

        <div className="timer-shell">
          <span className="eyebrow">Temporizador</span>
          <strong>{formatTimer(cardioSecondsLeft)}</strong>
          <span>
            Hechos {cardioDoneMinutes} de {cardioMinutes} min
          </span>
        </div>

        <div className="step-actions">
          <button type="button" className="secondary-button" onClick={onToggleTimer}>
            {cardioRunning ? <Pause size={16} /> : <Play size={16} />}
            {cardioRunning ? "Pausar" : "Empezar"}
          </button>
          <button type="button" className="ghost-button" onClick={onResetTimer}>
            <RotateCcw size={16} />
            Reiniciar
          </button>
          <button type="button" className="primary-button" onClick={onNext}>
            {hasExercises ? "Ir al siguiente paso" : "Ir al cierre"}
            <ChevronRight size={16} />
          </button>
        </div>
      </section>
    </section>
  );
}

function ExerciseStep({
  exercise,
  state,
  advice,
  previousEntry,
  position,
  total,
  onWeightChange,
  onNotesChange,
  onSetChange,
  onToggleSet,
  onBack,
  onNext
}) {
  const CategoryIcon = categoryIcons[exercise.category] ?? Dumbbell;
  const coachToneClass = {
    success: "coach-card-success",
    warning: "coach-card-warning",
    danger: "coach-card-danger",
    info: "coach-card-info",
    neutral: "coach-card-neutral"
  }[advice.tone];

  return (
    <section className="app-stack">
      <section className="surface session-card">
        <div className="header-row">
          <div className="card-copy">
            <div className="pill-row">
              <span className="icon-pill">
                <CategoryIcon size={15} />
                {exercise.category}
              </span>
              <span className="status-pill-soft">
                Ejercicio {position} de {total}
              </span>
            </div>
            <h2>{exercise.name}</h2>
            <p>{exercise.onboardingNote}</p>
          </div>
        </div>

        <div className="detail-grid">
          <article className="detail-card">
            <p className="eyebrow">Maquina</p>
            <strong>{exercise.machine}</strong>
            <p>{exercise.instructions}</p>
          </article>

          <article className="detail-card detail-card-muted">
            <p className="eyebrow">Objetivo</p>
            <strong>
              {exercise.sets} series de {exercise.reps}
            </strong>
            <p>Peso actual recomendado: {state.currentWeightKg} kg.</p>
          </article>
        </div>

        {previousEntry ? (
          <article className="detail-card">
            <p className="eyebrow">Ultima vez</p>
            <strong>
              {previousEntry.completedSets}/{previousEntry.totalSets} series completadas
            </strong>
            <p>
              {previousEntry.weightKg} kg · {previousEntry.dateLabel}
            </p>
          </article>
        ) : null}

        <label className="field">
          <span>Peso de trabajo hoy</span>
          <input
            type="number"
            min="0"
            step="2.5"
            value={state.currentWeightKg}
            onChange={(event) => onWeightChange(event.target.value)}
          />
        </label>

        <div className="set-list">
          {state.sets.map((set, index) => (
            <article key={set.setNumber} className="set-card">
              <div className="set-head">
                <strong>Serie {set.setNumber}</strong>
                <label className="checkbox-row">
                  <input type="checkbox" checked={set.completed} onChange={() => onToggleSet(index)} />
                  <span>Hecha</span>
                </label>
              </div>

              <div className="field-grid field-grid-tight">
                <label className="field">
                  <span>Reps</span>
                  <input
                    type="number"
                    min="0"
                    placeholder={exercise.reps}
                    value={set.reps}
                    onChange={(event) => onSetChange(index, "reps", event.target.value)}
                  />
                </label>
                <label className="field">
                  <span>RIR</span>
                  <input
                    type="number"
                    min="0"
                    max="5"
                    placeholder="2"
                    value={set.rir}
                    onChange={(event) => onSetChange(index, "rir", event.target.value)}
                  />
                </label>
              </div>
            </article>
          ))}
        </div>

        <label className="field">
          <span>Notas de este ejercicio</span>
          <textarea
            value={state.notes}
            onChange={(event) => onNotesChange(event.target.value)}
            placeholder="Sensaciones, molestias, truco de maquina, altura del asiento..."
          />
        </label>

        <article className={`coach-card ${coachToneClass}`}>
          <div className="card-copy">
            <p className="eyebrow">Progresion</p>
            <h3>{advice.label}</h3>
            <p>{advice.reason}</p>
          </div>
          <div className="coach-side">
            <span className="status-pill-soft status-pill-soft-brand">Siguiente peso: {advice.nextWeightKg} kg</span>
          </div>
        </article>

        <div className="step-actions">
          <button type="button" className="ghost-button" onClick={onBack}>
            <ChevronLeft size={16} />
            Paso anterior
          </button>
          <button type="button" className="primary-button" onClick={onNext}>
            Siguiente paso
            <ChevronRight size={16} />
          </button>
        </div>
      </section>
    </section>
  );
}

function SummaryStep({
  cardioMode,
  cardioDoneMinutes,
  cardioTargetMinutes,
  completion,
  activeCount,
  disabledCount,
  energyScore,
  sessionNote,
  onEnergyChange,
  onNoteChange,
  onBack,
  onRestart,
  onSave,
  saveDisabled
}) {
  return (
    <section className="app-stack">
      <section className="surface session-card">
        <div className="section-head">
          <p className="eyebrow">Cierre</p>
          <h2>Resume la sesion y guarda</h2>
          <p>Con esto dejas listo el siguiente entreno y mantienes el historial limpio desde el movil.</p>
        </div>

        <div className="overview-grid">
          <article className="metric-card">
            <span>Cardio</span>
            <strong>
              {cardioDoneMinutes}/{cardioTargetMinutes} min
            </strong>
            <p>Modo elegido: {cardioMode}.</p>
          </article>
          <article className="metric-card">
            <span>Fuerza</span>
            <strong>
              {completion.completedSets}/{completion.totalSets} series
            </strong>
            <p>
              {completion.completedExercises}/{completion.totalExercises} maquinas cerradas.
            </p>
          </article>
          <article className="metric-card">
            <span>Disponibilidad</span>
            <strong>
              {activeCount} activas / {disabledCount} ocultas
            </strong>
            <p>Las maquinas apagadas no interrumpen la sesion.</p>
          </article>
        </div>

        <div className="section-head section-head-tight">
          <p className="eyebrow">Energia</p>
          <h3>Como has ido hoy</h3>
        </div>

        <div className="energy-row">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              className={`energy-chip ${energyScore === value ? "active" : ""}`}
              onClick={() => onEnergyChange(value)}
            >
              <Flame size={16} />
              {value}
            </button>
          ))}
        </div>

        <label className="field">
          <span>Nota general</span>
          <textarea
            value={sessionNote}
            onChange={(event) => onNoteChange(event.target.value)}
            placeholder="Como te sentiste, que maquina estaba ocupada, si hubo cansancio o si todo fue muy comodo..."
          />
        </label>

        <div className="step-actions">
          <button type="button" className="ghost-button" onClick={onBack}>
            <ChevronLeft size={16} />
            Volver
          </button>
          <button type="button" className="secondary-button" onClick={onRestart}>
            <RotateCcw size={16} />
            Reiniciar dia
          </button>
          <button type="button" className="primary-button" onClick={onSave} disabled={saveDisabled}>
            <Save size={16} />
            Guardar sesion
          </button>
        </div>
      </section>
    </section>
  );
}

function HistoryScreen({ sessions, insights, onBack }) {
  return (
    <section className="app-stack">
      <section className="surface hero-card compact-hero">
        <div className="hero-topline">
          <span className="status-pill status-pill-strong">Historial</span>
          <span className="status-pill">Progreso real</span>
        </div>
        <h1>Tus ultimas sesiones</h1>
        <p className="hero-copy">Cardio, series y notas en un formato corto para revisar desde el movil.</p>
      </section>

      <section className="surface">
        <div className="overview-grid">
          <article className="metric-card">
            <span>Sesiones</span>
            <strong>{insights.totalSessions}</strong>
            <p>Total acumulado.</p>
          </article>
          <article className="metric-card">
            <span>Ultimos 7 dias</span>
            <strong>{insights.sessionsLast7Days}</strong>
            <p>Ritmo semanal reciente.</p>
          </article>
          <article className="metric-card">
            <span>Cardio total</span>
            <strong>{insights.totalCardio} min</strong>
            <p>Tiempo ya metido en cardio.</p>
          </article>
        </div>
      </section>

      {sessions.length ? (
        <section className="history-list">
          {sessions.map((session) => (
            <article key={session.id} className="surface history-card">
              <div className="history-head">
                <div className="card-copy">
                  <p className="eyebrow">{dayLabels[session.day] ?? session.day}</p>
                  <h3>{session.dateLabel}</h3>
                </div>
                <span className="status-pill-soft status-pill-soft-brand">{session.completionPercent}% completado</span>
              </div>

              <div className="history-meta">
                <span>
                  <Clock3 size={15} />
                  {session.cardioMinutes}/{session.cardioTargetMinutes} min de cardio
                </span>
                <span>
                  <Flame size={15} />
                  Energia {session.energyScore || "-"}
                </span>
                <span>
                  <CalendarDays size={15} />
                  {session.exercises?.length ?? 0} ejercicios tocados
                </span>
              </div>

              {session.notes ? <div className="history-note">{session.notes}</div> : null}

              <div className="history-exercise-list">
                {(session.exercises ?? []).map((exercise) => (
                  <div key={exercise.exerciseId} className="history-exercise">
                    <strong>{exercise.name}</strong>
                    <span>
                      {exercise.completedSets}/{exercise.totalSets} series · {exercise.weightKg} kg
                    </span>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </section>
      ) : (
        <section className="surface empty-card">
          <h3>Aun no hay sesiones guardadas</h3>
          <p>Cuando cierres el primer entrenamiento te aparecera aqui con cardio, fuerza y notas.</p>
        </section>
      )}

      <button type="button" className="primary-button" onClick={onBack}>
        <ChevronLeft size={16} />
        Volver a la sesion
      </button>
    </section>
  );
}

export default function App() {
  const [appData, setAppData] = useState(() => loadStoredData());
  const [screen, setScreen] = useState(() => getInitialScreen(loadStoredData()));
  const [onboardingDraft, setOnboardingDraft] = useState(null);
  const [onboardingDay, setOnboardingDay] = useState("dia1");
  const [stepIndex, setStepIndex] = useState(0);
  const [cardioSecondsLeft, setCardioSecondsLeft] = useState(20 * 60);
  const [cardioRunning, setCardioRunning] = useState(false);
  const [energyScore, setEnergyScore] = useState(3);
  const [sessionNote, setSessionNote] = useState("");
  const [toast, setToast] = useState("");

  const activeProfileKey = appData.activeProfile;
  const profile = activeProfileKey ? appData.profiles[activeProfileKey] : null;
  const plan = activeProfileKey ? plans[activeProfileKey] : null;
  const dayKey = profile?.selectedDay ?? "dia1";
  const allExercises =
    profile && activeProfileKey
      ? getConfiguredExercises(profile, activeProfileKey, dayKey, { includeDisabled: true })
      : [];
  const exercises = allExercises.filter((exercise) => exercise.enabled !== false);
  const disabledCount = Math.max(0, allExercises.length - exercises.length);
  const dayState = activeProfileKey ? appData.athletes[activeProfileKey].days[dayKey] : {};
  const completion = getCompletion(exercises, dayState);
  const sortedSessions = activeProfileKey
    ? [...appData.sessions]
        .filter((session) => session.athlete === activeProfileKey)
        .sort((left, right) => Date.parse(right.performedAt ?? "") - Date.parse(left.performedAt ?? ""))
    : [];
  const previousEntries = buildPreviousEntryMap(sortedSessions);
  const insights = getAthleteInsights(sortedSessions);
  const cardioDoneMinutes = profile ? getCardioDoneMinutes(profile.cardioMinutes, cardioSecondsLeft) : 0;
  const totalSteps = exercises.length + 2;
  const currentStepNumber = Math.min(totalSteps, stepIndex + 1);
  const currentExercise = stepIndex > 0 && stepIndex <= exercises.length ? exercises[stepIndex - 1] : null;
  const currentExerciseState = currentExercise ? dayState[currentExercise.id] : null;
  const currentAdvice =
    currentExercise && currentExerciseState ? getProgressionAdvice(currentExercise, currentExerciseState) : null;
  const currentLabel =
    stepIndex === 0
      ? "Cardio"
      : stepIndex === exercises.length + 1
        ? "Resumen"
        : currentExercise?.name ?? "Sesion";
  const saveDisabled = completion.completedSets === 0 && cardioDoneMinutes === 0;

  useEffect(() => {
    saveStoredData(appData);
  }, [appData]);

  useEffect(() => {
    if (!toast) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timeoutId);
  }, [toast]);

  useEffect(() => {
    if (screen !== "onboarding" || !profile) {
      return;
    }

    setOnboardingDraft(buildDraft(profile));
    setOnboardingDay(profile.selectedDay ?? "dia1");
  }, [screen, activeProfileKey]);

  useEffect(() => {
    if (!profile || screen !== "session") {
      return;
    }

    setCardioRunning(false);
    setCardioSecondsLeft(profile.cardioMinutes * 60);
    setStepIndex(0);
    setEnergyScore(3);
    setSessionNote("");
  }, [screen, activeProfileKey, dayKey, profile?.cardioMinutes]);

  useEffect(() => {
    if (!cardioRunning) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      setCardioSecondsLeft((currentValue) => {
        if (currentValue <= 1) {
          window.clearInterval(intervalId);
          setCardioRunning(false);
          return 0;
        }

        return currentValue - 1;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [cardioRunning]);

  useEffect(() => {
    setStepIndex((currentValue) => Math.min(currentValue, exercises.length + 1));
  }, [exercises.length]);

  function mutateAppData(mutator) {
    setAppData((currentData) => {
      const nextData = cloneData(currentData);
      mutator(nextData);
      return nextData;
    });
  }

  function handlePickProfile(profileKey) {
    mutateAppData((nextData) => {
      nextData.activeProfile = profileKey;
    });

    setScreen(appData.profiles[profileKey]?.onboardingCompleted ? "session" : "onboarding");
  }

  function handleLogout() {
    mutateAppData((nextData) => {
      nextData.activeProfile = null;
    });
    setScreen("access");
    setToast("Sesion cerrada.");
  }

  function handleOpenOnboarding() {
    setScreen("onboarding");
  }

  function handleOpenHistory() {
    setScreen("history");
  }

  function handleBackToSession() {
    setScreen("session");
  }

  function handleChangeDay(nextDay) {
    mutateAppData((nextData) => {
      nextData.profiles[activeProfileKey].selectedDay = nextDay;
    });
    setScreen("session");
    setToast(`${dayLabels[nextDay]} listo.`);
  }

  function handleDraftCardioMode(mode) {
    setOnboardingDraft((currentDraft) => ({
      ...currentDraft,
      cardioMode: mode
    }));
  }

  function handleDraftCardioMinutes(minutes) {
    setOnboardingDraft((currentDraft) => ({
      ...currentDraft,
      cardioMinutes: String(minutes)
    }));
  }

  function handleDraftExerciseChange(dayToEdit, exerciseId, value) {
    setOnboardingDraft((currentDraft) => {
      const nextDraft = cloneData(currentDraft);
      nextDraft.exerciseConfigs[dayToEdit][exerciseId] = value;
      return nextDraft;
    });
  }

  function handleSaveOnboarding() {
    const normalized = normalizeDraft(onboardingDraft, activeProfileKey);

    mutateAppData((nextData) => {
      const nextProfile = nextData.profiles[activeProfileKey];
      const onboardingWasCompleted = nextProfile.onboardingCompleted;

      nextProfile.cardioMode = normalized.cardioMode;
      nextProfile.cardioMinutes = normalized.cardioMinutes;
      nextProfile.exerciseConfigs = normalized.exerciseConfigs;
      nextProfile.selectedDay = onboardingDay;
      nextProfile.onboardingCompleted = true;

      if (!onboardingWasCompleted) {
        initializeProfileState(nextData, activeProfileKey);
      } else {
        syncProfileWithConfig(nextData, activeProfileKey);
      }
    });

    setScreen("session");
    setToast("Gym actualizado. Solo veras las maquinas activas.");
  }

  function handleExitOnboarding() {
    if (profile?.onboardingCompleted) {
      setScreen("session");
      return;
    }

    mutateAppData((nextData) => {
      nextData.activeProfile = null;
    });
    setScreen("access");
  }

  function handleSessionCardioMode(mode) {
    mutateAppData((nextData) => {
      nextData.profiles[activeProfileKey].cardioMode = mode;
    });
  }

  function handleSessionCardioMinutes(minutes) {
    mutateAppData((nextData) => {
      nextData.profiles[activeProfileKey].cardioMinutes = minutes;
    });
  }

  function handleToggleTimer() {
    if (cardioSecondsLeft === 0) {
      setCardioSecondsLeft(profile.cardioMinutes * 60);
    }

    setCardioRunning((value) => !value);
  }

  function handleResetTimer() {
    setCardioRunning(false);
    setCardioSecondsLeft(profile.cardioMinutes * 60);
  }

  function handleGoToFirstExercise() {
    setCardioRunning(false);
    setStepIndex(exercises.length ? 1 : exercises.length + 1);
  }

  function handleBackStep() {
    setStepIndex((currentValue) => Math.max(0, currentValue - 1));
  }

  function handleNextStep() {
    setStepIndex((currentValue) => Math.min(exercises.length + 1, currentValue + 1));
  }

  function updateExerciseState(exerciseId, mutator) {
    mutateAppData((nextData) => {
      const nextState = nextData.athletes[activeProfileKey].days[dayKey][exerciseId];
      mutator(nextState);
      nextState.updatedAt = formatTimestamp();
    });
  }

  function handleWeightChange(exerciseId, value) {
    updateExerciseState(exerciseId, (nextState) => {
      nextState.currentWeightKg = Math.max(0, Number(value) || 0);
    });
  }

  function handleNotesChange(exerciseId, value) {
    updateExerciseState(exerciseId, (nextState) => {
      nextState.notes = value;
    });
  }

  function handleSetChange(exerciseId, setIndex, field, value) {
    updateExerciseState(exerciseId, (nextState) => {
      nextState.sets[setIndex][field] = value;
    });
  }

  function handleToggleSet(exerciseId, setIndex) {
    updateExerciseState(exerciseId, (nextState) => {
      nextState.sets[setIndex].completed = !nextState.sets[setIndex].completed;
    });
  }

  function handleRestartDay() {
    mutateAppData((nextData) => {
      exercises.forEach((exercise) => {
        nextData.athletes[activeProfileKey].days[dayKey][exercise.id] = {
          ...createExerciseState(exercise),
          updatedAt: formatTimestamp()
        };
      });
    });

    setCardioRunning(false);
    setCardioSecondsLeft(profile.cardioMinutes * 60);
    setStepIndex(0);
    setEnergyScore(3);
    setSessionNote("");
    setToast("Dia reiniciado.");
  }

  function handleSaveSession() {
    if (saveDisabled) {
      setToast("Haz algo de cardio o completa alguna serie antes de guardar.");
      return;
    }

    const performedAt = new Date().toISOString();

    mutateAppData((nextData) => {
      const sessionExercises = exercises
        .map((exercise) => {
          const state = nextData.athletes[activeProfileKey].days[dayKey][exercise.id];
          const completedSets = state.sets.filter((set) => set.completed).length;

          if (!isExerciseTouched(state)) {
            return null;
          }

          return {
            exerciseId: exercise.id,
            name: exercise.name,
            category: exercise.category,
            weightKg: state.currentWeightKg,
            completedSets,
            totalSets: exercise.sets,
            notes: state.notes,
            sets: state.sets
          };
        })
        .filter(Boolean);

      nextData.sessions.unshift({
        id: `${activeProfileKey}-${dayKey}-${performedAt}`,
        athlete: activeProfileKey,
        day: dayKey,
        performedAt,
        dateLabel: formatTimestamp(performedAt),
        cardioMode: profile.cardioMode,
        cardioMinutes: cardioDoneMinutes,
        cardioTargetMinutes: profile.cardioMinutes,
        energyScore,
        completionPercent: completion.completionPercent,
        notes: sessionNote.trim(),
        exercises: sessionExercises
      });

      exercises.forEach((exercise) => {
        const state = nextData.athletes[activeProfileKey].days[dayKey][exercise.id];
        const advice = getProgressionAdvice(exercise, state);

        nextData.athletes[activeProfileKey].days[dayKey][exercise.id] = {
          ...createExerciseState({
            ...exercise,
            startWeightKg: advice.nextWeightKg
          }),
          updatedAt: formatTimestamp()
        };
      });
    });

    setCardioRunning(false);
    setCardioSecondsLeft(profile.cardioMinutes * 60);
    setStepIndex(0);
    setEnergyScore(3);
    setSessionNote("");
    setScreen("history");
    setToast("Sesion guardada y progreso actualizado.");
  }

  if (!activeProfileKey || !profile || !plan) {
    return (
      <div className="app-shell">
        <div className="app-glow glow-one" />
        <div className="app-glow glow-two" />
        <main className="mobile-shell">
          <AccessScreen onPick={handlePickProfile} />
          {toast ? <div className="toast">{toast}</div> : null}
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <div className="app-glow glow-one" />
      <div className="app-glow glow-two" />

      <main className="mobile-shell">
        {screen === "onboarding" && onboardingDraft ? (
          <OnboardingScreen
            athleteKey={activeProfileKey}
            plan={plan}
            draft={onboardingDraft}
            selectedDay={onboardingDay}
            onDayChange={setOnboardingDay}
            onDraftCardioMode={handleDraftCardioMode}
            onDraftCardioMinutes={handleDraftCardioMinutes}
            onDraftExerciseChange={handleDraftExerciseChange}
            onSave={handleSaveOnboarding}
            onExit={handleExitOnboarding}
            canExit={profile.onboardingCompleted}
          />
        ) : null}

        {screen === "session" ? (
          <section className="app-stack">
            <SessionHeader
              plan={plan}
              profile={profile}
              dayKey={dayKey}
              activeCount={exercises.length}
              disabledCount={disabledCount}
              onDayChange={handleChangeDay}
              onOpenHistory={handleOpenHistory}
              onOpenOnboarding={handleOpenOnboarding}
              onLogout={handleLogout}
            />

            <SessionProgress
              currentStep={currentStepNumber}
              totalSteps={totalSteps}
              currentLabel={currentLabel}
              completionPercent={completion.completionPercent}
            />

            {stepIndex === 0 ? (
              <CardioStep
                cardioMode={profile.cardioMode}
                cardioMinutes={profile.cardioMinutes}
                cardioSecondsLeft={cardioSecondsLeft}
                cardioRunning={cardioRunning}
                cardioDoneMinutes={cardioDoneMinutes}
                hasExercises={Boolean(exercises.length)}
                onChangeMode={handleSessionCardioMode}
                onChangeMinutes={handleSessionCardioMinutes}
                onToggleTimer={handleToggleTimer}
                onResetTimer={handleResetTimer}
                onNext={handleGoToFirstExercise}
              />
            ) : null}

            {stepIndex > 0 && stepIndex <= exercises.length && currentExercise && currentExerciseState && currentAdvice ? (
              <ExerciseStep
                exercise={currentExercise}
                state={currentExerciseState}
                advice={currentAdvice}
                previousEntry={previousEntries[currentExercise.id]}
                position={stepIndex}
                total={exercises.length}
                onWeightChange={(value) => handleWeightChange(currentExercise.id, value)}
                onNotesChange={(value) => handleNotesChange(currentExercise.id, value)}
                onSetChange={(setIndex, field, value) => handleSetChange(currentExercise.id, setIndex, field, value)}
                onToggleSet={(setIndex) => handleToggleSet(currentExercise.id, setIndex)}
                onBack={handleBackStep}
                onNext={handleNextStep}
              />
            ) : null}

            {stepIndex === exercises.length + 1 ? (
              <SummaryStep
                cardioMode={profile.cardioMode}
                cardioDoneMinutes={cardioDoneMinutes}
                cardioTargetMinutes={profile.cardioMinutes}
                completion={completion}
                activeCount={exercises.length}
                disabledCount={disabledCount}
                energyScore={energyScore}
                sessionNote={sessionNote}
                onEnergyChange={setEnergyScore}
                onNoteChange={setSessionNote}
                onBack={handleBackStep}
                onRestart={handleRestartDay}
                onSave={handleSaveSession}
                saveDisabled={saveDisabled}
              />
            ) : null}
          </section>
        ) : null}

        {screen === "history" ? (
          <HistoryScreen sessions={sortedSessions} insights={insights} onBack={handleBackToSession} />
        ) : null}

        {toast ? <div className="toast">{toast}</div> : null}
      </main>
    </div>
  );
}
