import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import StatCard from "../Metricas/StatCard";
import { statusStyles } from "./estilos";
import { useOrdenesComprador, montoUltimos30, formatoCLP } from "../../services/ordenesService";
import { ESTADOS_ORDEN, fechaLarga } from "../../services/selectors";
import "../Metricas/StatCard.css";
import "../Cotizaciones/Step1Productos.css";
import "./OrdenesPage.css";

const filters = ["Todas", "Pendiente", "Preparando", "En camino", "Entregada", "Cancelada"];

export default function OrdenesPage() {
  const ordenes = useOrdenesComprador();
  const [filter, setFilter] = useState("Todas");
  const [q, setQ] = useState("");

  const stats = useMemo(
    () => [
      { label: "Órdenes totales", value: String(ordenes.length) },
      { label: "En proceso", value: String(ordenes.filter((o) => ["pendiente", "preparando", "en_camino"].includes(o.estado)).length) },
      { label: "Entregadas", value: String(ordenes.filter((o) => o.estado === "entregada").length) },
      { label: "Monto total (30 días)", value: formatoCLP(montoUltimos30(ordenes)) },
    ],
    [ordenes]
  );

  const visible = ordenes.filter(
    (o) =>
      (filter === "Todas" || ESTADOS_ORDEN[o.estado].label === filter) &&
      `${o.id} ${o.proveedor.nombre}`.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="ordenes-page">
      <div>
        <h1 className="page-title">Órdenes</h1>
        <p className="page-subtitle">Historial de tus compras confirmadas</p>
      </div>

      <div className="metrics-grid">
        {stats.map((s) => (
          <StatCard key={s.label} label={s.label} value={s.value} delta="+0%" icon="clipboard" />
        ))}
      </div>

      <div className="chart-card">
        <div className="ordenes-toolbar">
          <div className="ordenes-search">
            <Search size={15} strokeWidth={2} />
            <input type="text" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por N° de orden o proveedor..." />
          </div>
          <div className="ordenes-filters">
            {filters.map((f) => (
              <button key={f} className={`filter-chip${filter === f ? " is-active" : ""}`} onClick={() => setFilter(f)}>
                {f}
              </button>
            ))}
          </div>
        </div>

        <table className="simple-table">
          <thead>
            <tr>
              <th>N° Orden</th>
              <th>Fecha</th>
              <th>Proveedor</th>
              <th>Productos</th>
              <th>Total</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((o) => {
              const label = ESTADOS_ORDEN[o.estado].label;
              const style = statusStyles[label];
              return (
                <tr key={o.id}>
                  <td className="ordenes-id">{o.id}</td>
                  <td>{fechaLarga(o.creado_en)}</td>
                  <td>{o.proveedor.nombre}</td>
                  <td>{o.items.length}</td>
                  <td>{formatoCLP(o.total)}</td>
                  <td>
                    <span className="status-badge" style={{ background: style.bg, color: style.color }}>
                      {label}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {visible.length === 0 && <p className="ordenes-empty">No hay órdenes que coincidan.</p>}
      </div>
    </div>
  );
}
