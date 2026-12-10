import { Activity } from "lucide-react";
import StatCard from "../../Metricas/StatCard";
import { useOrdenesProveedor, useCotizacionesRecibidas, useActividadProveedor, montoUltimos30, formatoCLP } from "../../../services/ordenesService";
import { useMisProductos, useMiPerfil } from "../../../services/catalogoService";
import { ACCIONES, hace } from "../../../services/selectors";
import "../../Metricas/StatCard.css";
import "../../Ordenes/OrdenesPage.css";
import "./InicioProveedorPage.css";

export default function InicioProveedorPage() {
  const ventas = useOrdenesProveedor();
  const cotizaciones = useCotizacionesRecibidas();
  const productos = useMisProductos();
  const perfil = useMiPerfil();
  const actividad = useActividadProveedor(6);

  const stats = [
    { label: "Ventas del mes", value: formatoCLP(montoUltimos30(ventas)), icon: "coin" },
    { label: "Cotizaciones pendientes", value: String(cotizaciones.filter((q) => q.estado === "solicitada").length), icon: "clipboard" },
    { label: "Productos activos", value: String(productos.filter((p) => p.activo && p.stock > 0).length), icon: "cart" },
    { label: "Calificación promedio", value: `${perfil.calificacion} ★`, icon: "users" },
  ];

  return (
    <div className="inicio-proveedor-page">
      <div>
        <h1 className="page-title">Hola de nuevo 👋</h1>
        <p className="page-subtitle">Este es el resumen de tu actividad como proveedor</p>
      </div>

      <div className="metrics-grid">
        {stats.map((s) => (
          <StatCard key={s.label} label={s.label} value={s.value} delta="+0%" icon={s.icon} />
        ))}
      </div>

      <div className="chart-card">
        <h3 className="chart-card-title">Actividad reciente</h3>
        <div className="seller-activity-list">
          {actividad.length === 0 && <p className="ordenes-empty">Aún no hay actividad.</p>}
          {actividad.map((a) => (
            <div key={a.id} className="seller-activity-row">
              <span className="seller-activity-icon">
                <Activity size={14} strokeWidth={2} />
              </span>
              <p className="seller-activity-text">
                <strong>{ACCIONES[a.accion] ?? a.accion}</strong> · {a.detalle}
              </p>
              <span className="seller-activity-time">{hace(a.creado_en)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
