import { CRITERIOS_BASE } from "./tripOptions";

export function TransportOptions({ transportes }) {
  return transportes.map(({ tipo, etiqueta }) => <option key={tipo} value={tipo}>{etiqueta}</option>);
}

export function Notice({ children, type = "error" }) {
  if (!children) return null;
  return <p className={`trip-notice ${type}`} role={type === "error" ? "alert" : "status"}>{children}</p>;
}

export function PrioritySliders({
  values,
  onChange,
  criterios = CRITERIOS_BASE,
  transport,
  transportLabel = transport,
}) {
  return (
    <div className="priority-list">
      {criterios.map(({ clave: key, etiqueta: label, aplicaCon }) => {
        const unavailable = Boolean(transport)
          && Array.isArray(aplicaCon)
          && !aplicaCon.includes(transport);
        const availabilityId = `priority-${key}-availability`;

        return (
          <label className={`priority-control${unavailable ? " not-applicable" : ""}`} key={key}>
            <span><strong>{label}</strong><output>{values[key] ?? 0}%</output></span>
            <input
              type="range"
              min="0"
              max="100"
              value={values[key] ?? 0}
              onChange={(event) => onChange(key, Number(event.target.value))}
              aria-label={label}
              aria-describedby={unavailable ? availabilityId : undefined}
              disabled={unavailable}
            />
            {unavailable && (
              <small className="priority-unavailable" id={availabilityId}>
                No aplica: este viaje es en {transportLabel.toLocaleLowerCase("es")}
              </small>
            )}
          </label>
        );
      })}
      <p className="priority-total">Total de prioridades <strong>{Object.values(values).reduce((sum, value) => sum + Number(value), 0)}%</strong></p>
    </div>
  );
}
