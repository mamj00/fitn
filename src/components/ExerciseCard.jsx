import {
  Activity,
  ArrowUp,
  Dumbbell,
  HeartPulse,
  ShieldCheck,
  Sparkles,
  Target,
  Waves
} from "lucide-react";
import { getProgressionAdvice } from "../lib/workout";

const categoryIcons = {
  Pierna: Waves,
  Espalda: Activity,
  Pecho: HeartPulse,
  Hombro: ArrowUp,
  Core: ShieldCheck,
  Glúteo: Target
};

export function ExerciseCard({
  exercise,
  state,
  previousEntry,
  onUpdateExercise,
  onApplyRecommendation,
  onPrefillExercise,
  onClearExercise
}) {
  const Icon = categoryIcons[exercise.category] || Dumbbell;
  const recommendation = getProgressionAdvice(exercise, state);
  const completedSets = state.sets.filter((set) => set.completed).length;

  return (
    <article className="exercise-card">
      <div className="exercise-header">
        <div className="exercise-badge">
          <Icon size={22} />
        </div>

        <div className="exercise-title-block">
          <div className="chips-row">
            <span className="chip chip-strong">{exercise.category}</span>
            <span className="chip">{exercise.sets} series</span>
            <span className="chip">{exercise.reps} reps</span>
            <span className="chip">{completedSets}/{exercise.sets} hechas</span>
          </div>
          <h3>{exercise.name}</h3>
          <p>{exercise.machine}</p>
        </div>
      </div>

      <div className="exercise-grid">
        <div className="exercise-panel">
          <span className="panel-label">Cómo hacerlo</span>
          <p>{exercise.instructions}</p>
        </div>

        <div className="exercise-panel">
          <span className="panel-label">Peso recomendado de salida</span>
          <p>{exercise.startWeightKg} kg</p>
        </div>
      </div>

      {previousEntry ? (
        <div className="exercise-panel previous-entry">
          <span className="panel-label">Última referencia guardada</span>
          <p>
            {previousEntry.dateLabel} · Peso usado: {previousEntry.currentWeightKg} kg · Sugerencia siguiente:{" "}
            {previousEntry.recommendedNextWeightKg} kg
          </p>
        </div>
      ) : null}

      <div className="exercise-form-grid">
        <label>
          <span>Peso actual (kg)</span>
          <input
            type="number"
            step="2.5"
            value={state.currentWeightKg}
            onChange={(event) =>
              onUpdateExercise((draft) => {
                draft.currentWeightKg = Number(event.target.value || 0);
              })
            }
          />
        </label>

        <label>
          <span>RIR objetivo</span>
          <input value={state.targetRir} readOnly />
        </label>

        <label className="wide">
          <span>Nota técnica</span>
          <input
            type="text"
            value={state.notes}
            placeholder="Ej. subir asiento, bajar ritmo, mantener peso"
            onChange={(event) =>
              onUpdateExercise((draft) => {
                draft.notes = event.target.value;
              })
            }
          />
        </label>
      </div>

      <div className="quick-actions">
        <button type="button" className="secondary-button" onClick={onPrefillExercise}>
          Rellenar objetivo
        </button>
        <button type="button" className="ghost-button" onClick={onClearExercise}>
          Limpiar ejercicio
        </button>
        <span className="updated-at">{state.updatedAt ? `Actualizado: ${state.updatedAt}` : "Aún sin cambios"}</span>
      </div>

      <div className="sets-grid">
        {state.sets.map((set, index) => (
          <div key={set.setNumber} className="set-card">
            <div className="set-card-top">
              <strong>Serie {set.setNumber}</strong>
              <label className="check-toggle">
                <input
                  type="checkbox"
                  checked={set.completed}
                  onChange={(event) =>
                    onUpdateExercise((draft) => {
                      draft.sets[index].completed = event.target.checked;
                    })
                  }
                />
                <span>Hecha</span>
              </label>
            </div>

            <div className="set-card-fields">
              <label>
                <span>Reps</span>
                <input
                  type="number"
                  value={set.reps}
                  onChange={(event) =>
                    onUpdateExercise((draft) => {
                      draft.sets[index].reps = event.target.value;
                    })
                  }
                />
              </label>

              <label>
                <span>RIR real</span>
                <input
                  type="number"
                  value={set.rir}
                  onChange={(event) =>
                    onUpdateExercise((draft) => {
                      draft.sets[index].rir = event.target.value;
                    })
                  }
                />
              </label>
            </div>
          </div>
        ))}
      </div>

      <div className={`recommendation recommendation-${recommendation.tone}`}>
        <div>
          <div className="recommendation-title">
            <Sparkles size={16} />
            <span>{recommendation.label}</span>
          </div>
          <p>{recommendation.reason}</p>
        </div>

        <div className="recommendation-actions">
          <strong>{recommendation.nextWeightKg} kg</strong>
          <button type="button" className="secondary-button" onClick={() => onApplyRecommendation(recommendation.nextWeightKg)}>
            Aplicar recomendación
          </button>
        </div>
      </div>
    </article>
  );
}
