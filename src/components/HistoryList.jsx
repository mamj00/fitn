export function HistoryList({ athlete, sessions }) {
  return (
    <section className="surface">
      <div className="section-head">
        <h2>Historial de {athlete.name}</h2>
        <p>Sesiones registradas en este dispositivo</p>
      </div>

      <div className="history-stack">
        {sessions.length === 0 ? (
          <div className="empty-state">
            <strong>Aún no hay sesiones guardadas.</strong>
            <p>Cuando cierres una sesión aparecerá aquí con sus recomendaciones.</p>
          </div>
        ) : (
          sessions.map((session) => (
            <article key={session.id} className="history-card">
              <div className="history-top">
                <div>
                  <strong>{session.day === "dia1" ? "Día 1" : "Día 2"}</strong>
                  <p>{session.dateLabel}</p>
                </div>
                <span>{session.completionPercent}% completado</span>
              </div>

              <p className="history-meta">
                Cardio: {session.cardioMinutes} min · Energía: {session.energyScore ?? "—"}/10
              </p>

              {session.sessionNotes ? <p className="history-note">{session.sessionNotes}</p> : null}

              <div className="history-exercises">
                {session.exercises.map((item) => (
                  <div key={item.exerciseId} className="history-exercise">
                    <strong>{item.exerciseName}</strong>
                    <p>
                      Peso usado: {item.currentWeightKg} kg · Siguiente sugerencia: {item.recommendedNextWeightKg} kg
                    </p>
                    <small>{item.reason}</small>
                  </div>
                ))}
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
