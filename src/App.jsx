import { useEffect, useMemo, useState } from "react";
import { Activity, Layers3, Sparkles } from "lucide-react";
import { DashboardInsights } from "./components/DashboardInsights";
import { DataTools } from "./components/DataTools";
import { ExerciseCard } from "./components/ExerciseCard";
import { HistoryList } from "./components/HistoryList";
import { SessionSidebar } from "./components/SessionSidebar";
import { plans } from "./data/plans";
import {
  buildPreviousEntryMap,
  createExerciseState,
  createInitialData,
  exportPayload,
  formatTimestamp,
  getAthleteInsights,
  getProgressionAdvice,
  getRangeMidpoint,
  loadStoredData,
  parseImportedPayload,
  saveStoredData
} from "./lib/workout";

function cloneData(data) {
  return structuredClone(data);
}

function downloadJson(filename, payload) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export default function App() {
  const [data, setData] = useState(() => loadStoredData());
  const [athleteKey, setAthleteKey] = useState("pareja");
  const [dayKey, setDayKey] = useState("dia1");
  const [cardioMinutes, setCardioMinutes] = useState("20");
  const [energyScore, setEnergyScore] = useState("7");
  const [sessionNotes, setSessionNotes] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [flashMessage, setFlashMessage] = useState("");

  useEffect(() => {
    saveStoredData(data);
  }, [data]);

  useEffect(() => {
    if (!flashMessage) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => setFlashMessage(""), 2800);
    return () => window.clearTimeout(timeoutId);
  }, [flashMessage]);

  const athlete = plans[athleteKey];
  const exercises = athlete.days[dayKey];
  const categories = useMemo(() => [...new Set(exercises.map((exercise) => exercise.category))], [exercises]);

  const filteredExercises = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return exercises.filter((exercise) => {
      const matchesCategory = categoryFilter === "all" || exercise.category === categoryFilter;
      const matchesSearch =
        !normalizedSearch ||
        exercise.name.toLowerCase().includes(normalizedSearch) ||
        exercise.machine.toLowerCase().includes(normalizedSearch);

      return matchesCategory && matchesSearch;
    });
  }, [categoryFilter, exercises, searchTerm]);

  const completion = useMemo(() => {
    const allSets = exercises.flatMap((exercise) => data.athletes[athleteKey].days[dayKey][exercise.id].sets);
    const completed = allSets.filter((set) => set.completed).length;
    const total = allSets.length || 1;

    return {
      completed,
      total: allSets.length,
      percent: Math.round((completed / total) * 100)
    };
  }, [athleteKey, data.athletes, dayKey, exercises]);

  const sessionsForAthlete = useMemo(
    () => data.sessions.filter((session) => session.athlete === athleteKey).slice().reverse(),
    [athleteKey, data.sessions]
  );

  const metrics = useMemo(() => getAthleteInsights(sessionsForAthlete), [sessionsForAthlete]);
  const previousEntryMap = useMemo(() => buildPreviousEntryMap(sessionsForAthlete), [sessionsForAthlete]);

  const readyExercises = useMemo(
    () =>
      exercises
        .map((exercise) => {
          const state = data.athletes[athleteKey].days[dayKey][exercise.id];
          const recommendation = getProgressionAdvice(exercise, state);

          return recommendation.tone === "success"
            ? {
                id: exercise.id,
                name: exercise.name,
                nextWeightKg: recommendation.nextWeightKg
              }
            : null;
        })
        .filter(Boolean),
    [athleteKey, data.athletes, dayKey, exercises]
  );

  function updateExerciseState(exerciseId, updater) {
    setData((previous) => {
      const next = cloneData(previous);
      const state = next.athletes[athleteKey].days[dayKey][exerciseId];
      updater(state);
      state.updatedAt = formatTimestamp();
      return next;
    });
  }

  function applyRecommendation(exerciseId, nextWeightKg) {
    updateExerciseState(exerciseId, (draft) => {
      draft.currentWeightKg = nextWeightKg;
    });
  }

  function prefillExercise(exercise) {
    updateExerciseState(exercise.id, (draft) => {
      const targetReps = getRangeMidpoint(exercise.reps);

      draft.sets = draft.sets.map((set) => ({
        ...set,
        reps: targetReps,
        rir: String(draft.targetRir),
        completed: true
      }));
    });
  }

  function clearExercise(exercise) {
    updateExerciseState(exercise.id, (draft) => {
      const freshState = createExerciseState(exercise);
      draft.notes = "";
      draft.sets = freshState.sets;
    });
  }

  function resetDay() {
    setData((previous) => {
      const next = cloneData(previous);

      exercises.forEach((exercise) => {
        const currentState = next.athletes[athleteKey].days[dayKey][exercise.id];
        const freshState = createExerciseState(exercise);

        next.athletes[athleteKey].days[dayKey][exercise.id] = {
          ...currentState,
          notes: "",
          sets: freshState.sets,
          updatedAt: formatTimestamp()
        };
      });

      return next;
    });

    setFlashMessage("Registro del día reiniciado.");
  }

  function saveSession() {
    if (completion.completed === 0) {
      setFlashMessage("Marca al menos una serie antes de guardar la sesión.");
      return;
    }

    const performedAt = new Date().toISOString();
    const payload = exercises.map((exercise) => {
      const state = data.athletes[athleteKey].days[dayKey][exercise.id];
      const recommendation = getProgressionAdvice(exercise, state);

      return {
        exerciseId: exercise.id,
        exerciseName: exercise.name,
        category: exercise.category,
        currentWeightKg: state.currentWeightKg,
        recommendedNextWeightKg: recommendation.nextWeightKg,
        advice: recommendation.label,
        reason: recommendation.reason,
        notes: state.notes,
        sets: state.sets
      };
    });

    setData((previous) => ({
      ...previous,
      sessions: [
        ...previous.sessions,
        {
          id: crypto.randomUUID(),
          athlete: athleteKey,
          day: dayKey,
          performedAt,
          dateLabel: formatTimestamp(performedAt),
          cardioMinutes: Number(cardioMinutes) || 0,
          energyScore: Number(energyScore) || null,
          sessionNotes,
          completionPercent: completion.percent,
          exercises: payload
        }
      ]
    }));

    setSessionNotes("");
    setFlashMessage("Sesión guardada en local.");
  }

  function exportData() {
    const filename = `fitn-backup-${new Date().toISOString().slice(0, 10)}.json`;
    downloadJson(filename, exportPayload(data));
    setFlashMessage("Backup exportado.");
  }

  async function importData(event) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    try {
      const text = await file.text();
      const parsed = parseImportedPayload(text);
      setData(parsed);
      setFlashMessage("Backup importado correctamente.");
    } catch {
      setFlashMessage("No se pudo importar el archivo.");
    } finally {
      event.target.value = "";
    }
  }

  function clearHistory() {
    if (!window.confirm("Esto vaciará el historial guardado en este dispositivo. ¿Continuar?")) {
      return;
    }

    setData((previous) => ({
      ...previous,
      sessions: []
    }));
    setFlashMessage("Historial eliminado.");
  }

  function resetAllData() {
    if (!window.confirm("Esto reiniciará ejercicios, sesiones y notas locales. ¿Continuar?")) {
      return;
    }

    setData(createInitialData());
    setFlashMessage("Datos locales reiniciados.");
  }

  return (
    <div className="app-shell">
      <div className="background-orb orb-a" />
      <div className="background-orb orb-b" />

      <main className="layout">
        <SessionSidebar
          athlete={athlete}
          athleteKey={athleteKey}
          dayKey={dayKey}
          completion={completion}
          sessionsForAthlete={sessionsForAthlete}
          cardioMinutes={cardioMinutes}
          energyScore={energyScore}
          sessionNotes={sessionNotes}
          searchTerm={searchTerm}
          categoryFilter={categoryFilter}
          categories={categories}
          onSearchChange={setSearchTerm}
          onCategoryChange={setCategoryFilter}
          onSelectAthlete={setAthleteKey}
          onSelectDay={setDayKey}
          onCardioChange={setCardioMinutes}
          onEnergyChange={setEnergyScore}
          onNotesChange={setSessionNotes}
          onSaveSession={saveSession}
          onResetDay={resetDay}
        />

        <section className="content-stack">
          <section className="surface banner-surface">
            <div className="banner-copy">
              <div className="hero-topline">
                <span className="pill">
                  <Sparkles size={14} />
                  Progresión automática
                </span>
                <span className="pill pill-muted">
                  <Layers3 size={14} />
                  Flujo mejorado
                </span>
              </div>

              <h2>{athlete.name} · {athlete.subtitle}</h2>
              <p>
                Cada ejercicio registra peso, series, repeticiones y RIR para sugerir la siguiente carga, mostrar la última referencia y acelerar el trabajo diario.
              </p>
            </div>

            <div className="banner-right">
              <div className="banner-metric">
                <Activity size={18} />
                <div>
                  <strong>{filteredExercises.length} ejercicios visibles</strong>
                  <span>{dayKey === "dia1" ? "Bloque principal" : "Bloque complementario"}</span>
                </div>
              </div>

              {flashMessage ? <div className="save-toast">{flashMessage}</div> : null}
            </div>
          </section>

          <DashboardInsights
            metrics={metrics}
            readyExercises={readyExercises}
            filteredCount={filteredExercises.length}
            totalExercises={exercises.length}
          />

          <section className="exercise-stack">
            {filteredExercises.length === 0 ? (
              <section className="surface">
                <div className="empty-state">
                  <strong>No hay ejercicios que coincidan con el filtro.</strong>
                  <p>Prueba con otra búsqueda o vuelve a la categoría “Todas”.</p>
                </div>
              </section>
            ) : (
              filteredExercises.map((exercise) => {
                const state = data.athletes[athleteKey].days[dayKey][exercise.id];

                return (
                  <ExerciseCard
                    key={exercise.id}
                    exercise={exercise}
                    state={state}
                    previousEntry={previousEntryMap[exercise.id]}
                    onUpdateExercise={(updater) => updateExerciseState(exercise.id, updater)}
                    onApplyRecommendation={(nextWeightKg) => applyRecommendation(exercise.id, nextWeightKg)}
                    onPrefillExercise={() => prefillExercise(exercise)}
                    onClearExercise={() => clearExercise(exercise)}
                  />
                );
              })
            )}
          </section>

          <DataTools
            onExport={exportData}
            onImport={importData}
            onClearHistory={clearHistory}
            onResetAll={resetAllData}
          />

          <HistoryList athlete={athlete} sessions={sessionsForAthlete} />
        </section>
      </main>
    </div>
  );
}
