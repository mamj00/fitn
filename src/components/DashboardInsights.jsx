import { Activity, Dumbbell, Heart, TrendingUp } from "lucide-react";

export function DashboardInsights({ metrics, readyExercises, filteredCount, totalExercises }) {
  return (
    <section className="surface">
      <div className="section-head">
        <h2>Resumen inteligente</h2>
        <p>Lectura rápida para saber cómo va la adherencia y qué merece atención hoy.</p>
      </div>

      <div className="insights-grid">
        <article className="insight-card">
          <div className="insight-icon">
            <Activity size={18} />
          </div>
          <strong>{metrics.sessionsLast7Days}</strong>
          <span>Sesiones en los últimos 7 días</span>
        </article>

        <article className="insight-card">
          <div className="insight-icon">
            <Heart size={18} />
          </div>
          <strong>{metrics.averageEnergy}</strong>
          <span>Energía media registrada</span>
        </article>

        <article className="insight-card">
          <div className="insight-icon">
            <TrendingUp size={18} />
          </div>
          <strong>{readyExercises.length}</strong>
          <span>Ejercicios listos para subir carga</span>
        </article>

        <article className="insight-card">
          <div className="insight-icon">
            <Dumbbell size={18} />
          </div>
          <strong>{filteredCount}/{totalExercises}</strong>
          <span>Ejercicios visibles en la sesión</span>
        </article>
      </div>

      <div className="ready-list">
        <div className="panel-label">Foco recomendado</div>
        {readyExercises.length === 0 ? (
          <p>No hay ejercicios con señal clara de subida todavía. Mantén la técnica y termina el bloque.</p>
        ) : (
          <ul className="ready-exercises">
            {readyExercises.map((exercise) => (
              <li key={exercise.id}>
                <strong>{exercise.name}</strong>
                <span>Siguiente carga sugerida: {exercise.nextWeightKg} kg</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

