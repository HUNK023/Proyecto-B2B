import StatCard from "../../Metricas/StatCard";
import { statusStyles } from "../../Ordenes/estilos";
import { useOrdenesProveedor, avanzarOrden, montoUltimos30, formatoCLP } from "../../../services/ordenesService";
import { ESTADOS_ORDEN, SIGUIENTE_ESTADO, fechaLarga } from "../../../services/selectors";
import "../../Metricas/StatCard.css";
import "../../Ordenes/OrdenesPage.css";

const ACCION = { pendiente: "Preparar", preparando: "Enviar", en_camino: "Marcar entregada" };

export default function VentasPage() {
  const ventas = useOrdenesProveedor();
  const stats = [
    { label: "Ventas totales", value: String(ventas.filter((o) => o.estado !== "cancelada").length) },
    { label: "En curso", value: String(ventas.filter((o) => SIGUIENTE_ESTADO[o.estado]).length) },
    { label: "Entregadas", value: String(ventas.filter((o) => o.estado === "entregada").length) },
    { label: "Monto total (30 días)", value: formatoCLP(montoUltimos30(ventas)) },
  ];

  return (
    <div className="ordenes-page">
      <div>
        <h1 className="page-title">Ventas</h1>
        <p className="page-subtitle">Historial de ventas a tus compradores</p>
      </div>

      <div className="metrics-grid">
        {stats.map((s) => (
          <StatCard key={s.label} label={s.label} value={s.value} delta="+0%" icon="cart" />
        ))}
      </div>

      <div className="chart-card">
        <table className="simple-table">
          <thead>
            <tr>
              <th>N° Venta</th>
              <th>Fecha</th>
              <th>Comprador</th>
              <th>Productos</th>
              <th>Total</th>
              <th>Estado</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {ventas.map((o) => {
              const label = ESTADOS_ORDEN[o.estado].label;
              const style = statusStyles[label];
              return (
                <tr key={o.id}>
                  <td className="ordenes-id">{o.id}</td>
                  <td>{fechaLarga(o.creado_en)}</td>
                  <td>{o.comprador.nombre}</td>
                  <td>{o.items.length}</td>
                  <td>{formatoCLP(o.total)}</td>
                  <td>
                    <span className="status-badge" style={{ background: style.bg, color: style.color }}>{label}</span>
                  </td>
                  <td>
                    {ACCION[o.estado] && (
                      <button className="ghost-btn small" onClick={() => avanzarOrden(o.id)}>{ACCION[o.estado]}</button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {ventas.length === 0 && <p className="ordenes-empty">Aún no tienes ventas.</p>}
      </div>
    </div>
  );
}
