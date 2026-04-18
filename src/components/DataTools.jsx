import { Download, RotateCcw, Trash2, Upload } from "lucide-react";

export function DataTools({ onExport, onImport, onClearHistory, onResetAll }) {
  return (
    <section className="surface">
      <div className="section-head">
        <h2>Herramientas de datos</h2>
        <p>Backup local, restauración rápida y limpieza segura del historial.</p>
      </div>

      <div className="tools-grid">
        <button type="button" className="secondary-button" onClick={onExport}>
          <Download size={18} />
          Exportar backup
        </button>

        <label className="secondary-button file-button">
          <Upload size={18} />
          Importar backup
          <input type="file" accept="application/json" onChange={onImport} />
        </label>

        <button type="button" className="ghost-button" onClick={onClearHistory}>
          <Trash2 size={18} />
          Vaciar historial
        </button>

        <button type="button" className="ghost-button" onClick={onResetAll}>
          <RotateCcw size={18} />
          Reinicio completo
        </button>
      </div>
    </section>
  );
}
