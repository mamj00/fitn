import { CalendarDays, Clock3, Save, ShieldCheck } from "lucide-react";
import { StatCard } from "./StatCard";

export function SessionSidebar({
  athlete,
  athleteKey,
  dayKey,
  completion,
  sessionsForAthlete,
  cardioMinutes,
  energyScore,
  sessionNotes,
  searchTerm,
  categoryFilter,
  categories,
  onSearchChange,
  onCategoryChange,
  onSelectAthlete,
  onSelectDay,
  onCardioChange,
  onEnergyChange,
  onNotesChange,
  onSaveSession,
  onResetDay
}) {
  return (
    <aside className="sidebar-stack">
      <section className="surface surface-hero">
        <div className="hero-topline">
          <span className="pill">Fitn Tracker</span>
          <span className="pill pill-muted">Rutina guiada</span>
        </div>

        <h1>Seguimiento de gimnasio pensado para adherencia real</h1>
        <p>Una base limpia para registrar series, controlar RIR y progresar sin adivinar cargas.</p>

        <div className="hero-stats">
          <StatCard eyebrow="Objetivo" value="Perder grasa" detail="Sin sacrificar constancia ni técnica" />
          <StatCard eyebrow="Frecuencia" value="2 días" detail="Rutina simple, repetible y sostenible" />
          <StatCard eyebrow="Cardio" value="20-30 min" detail="Después de fuerza, a ritmo cómodo" />
        </div>
      </section>

      <section className="surface">
        <div className="section-head">
          <h2>Perfil activo</h2>
          <p>{athlete.goal}</p>
        </div>

        <div className="selector-grid">
          <button
            type="button"
            className={athleteKey === "pareja" ? "selector active" : "selector"}
            onClick={() => onSelectAthlete("pareja")}
          >
            <strong>Pareja</strong>
            <span>Mujer · 24 años</span>
          </button>

          <button
            type="button"
            className={athleteKey === "hombre" ? "selector active" : "selector"}
            onClick={() => onSelectAthlete("hombre")}
          >
            <strong>Hombre</strong>
            <span>25 años · fuerza general</span>
          </button>
        </div>

        <div className="day-tabs">
          <button type="button" className={dayKey === "dia1" ? "day-tab active" : "day-tab"} onClick={() => onSelectDay("dia1")}>
            Día 1
          </button>
          <button type="button" className={dayKey === "dia2" ? "day-tab active" : "day-tab"} onClick={() => onSelectDay("dia2")}>
            Día 2
          </button>
        </div>

        <div className="summary-card">
          <p className="eyebrow">Resumen profesional</p>
          <h3>{athlete.summary}</h3>
          <p>{athlete.cardio}</p>
        </div>
      </section>

      <section className="surface">
        <div className="section-head">
          <h2>Filtrar sesión</h2>
          <p>Encuentra rápido el ejercicio que te toca y reduce ruido visual.</p>
        </div>

        <label>
          <span>Buscar ejercicio</span>
          <input
            type="text"
            value={searchTerm}
            placeholder="Prensa, jalón, hombro..."
            onChange={(event) => onSearchChange(event.target.value)}
          />
        </label>

        <label>
          <span>Categoría</span>
          <select value={categoryFilter} onChange={(event) => onCategoryChange(event.target.value)}>
            <option value="all">Todas</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
      </section>

      <section className="surface">
        <div className="section-head">
          <h2>Estado del día</h2>
          <p>Progreso de la sesión actual</p>
        </div>

        <div className="progress-line">
          <div className="progress-labels">
            <span>Series completadas</span>
            <strong>{completion.percent}%</strong>
          </div>
          <div className="progress-track">
            <span style={{ width: `${completion.percent}%` }} />
          </div>
          <small>
            {completion.completed} de {completion.total} series marcadas.
          </small>
        </div>

        <div className="mini-stats">
          <div>
            <CalendarDays size={18} />
            <span>{sessionsForAthlete.length} sesiones</span>
          </div>
          <div>
            <ShieldCheck size={18} />
            <span>RIR objetivo 2</span>
          </div>
          <div>
            <Clock3 size={18} />
            <span>Guardado local</span>
          </div>
        </div>
      </section>

      <section className="surface">
        <div className="section-head">
          <h2>Cerrar sesión</h2>
          <p>Registrar cardio, energía y sensaciones generales</p>
        </div>

        <div className="form-row">
          <label>
            <span>Cardio (min)</span>
            <input type="number" value={cardioMinutes} onChange={(event) => onCardioChange(event.target.value)} />
          </label>

          <label>
            <span>Energía (1-10)</span>
            <input type="number" value={energyScore} onChange={(event) => onEnergyChange(event.target.value)} />
          </label>
        </div>

        <label className="textarea-field">
          <span>Notas de la sesión</span>
          <textarea
            value={sessionNotes}
            onChange={(event) => onNotesChange(event.target.value)}
            placeholder="Ej. hoy la prensa muy bien, jalón justo y molestias 0/10"
          />
        </label>

        <div className="action-stack">
          <button type="button" className="primary-button" onClick={onSaveSession}>
            <Save size={18} />
            Guardar sesión
          </button>

          <button type="button" className="ghost-button" onClick={onResetDay}>
            Reiniciar el día
          </button>
        </div>
      </section>

      <section className="surface">
        <div className="section-head">
          <h2>Reglas rápidas</h2>
        </div>
        <ul className="rules-list">
          <li>Empieza con el peso propuesto o menos si la máquina se siente dura.</li>
          <li>El objetivo es terminar con unas 2 repeticiones en reserva.</li>
          <li>Si todas las series llegan al rango alto con margen, sube un escalón.</li>
          <li>Si te quedas corto de reps, mantén o baja la carga.</li>
        </ul>
      </section>
    </aside>
  );
}
