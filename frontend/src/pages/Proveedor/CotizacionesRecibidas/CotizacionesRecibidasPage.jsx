import { useCotizacionesRecibidas } from "../../../services/ordenesService";
import { fechaLarga } from "../../../services/selectors";
import "../../Ordenes/OrdenesPage.css";
import "../../Cotizaciones/Step1Productos.css";
import "./CotizacionesRecibidasPage.css";

const ESTADO = {
  solicitada: { label: "Pendiente", bg: "#eef2ff", color: "#4338ca" },
  negociando: { label: "En negociación", bg: "var(--orange-50)", color: "var(--orange-600)" },
  aceptada: { label: "Aceptada", bg: "var(--green-50)", color: "var(--green-600)" },
};

export default function CotizacionesRecibidasPage({ onNavigate }) {
  const cotizaciones = useCotizacionesRecibidas();

  return (
    <div className="cotizaciones-recibidas-page">
      <div>
        <h1 className="page-title">Cotizaciones recibidas</h1>
        <p className="page-subtitle">Solicitudes de compradores esperando tu respuesta</p>
      </div>

      <div className="chart-card">
        <table className="simple-table">
          <thead>
            <tr>
              <th>N° Cotización</th>
              <th>Comprador</th>
              <th>Empresa</th>
              <th>Productos</th>
              <th>Fecha</th>
              <th>Estado</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {cotizaciones.map((q) => {
              const e = ESTADO[q.estado] ?? ESTADO.solicitada;
              const pendiente = q.estado === "solicitada";
              return (
                <tr key={q.id}>
                  <td className="ordenes-id">{q.id}</td>
                  <td>{q.comprador.nombre}</td>
                  <td>{q.comprador.empresa}</td>
                  <td>{q.items_solicitados.length}</td>
                  <td>{fechaLarga(q.creado_en)}</td>
                  <td>
                    <span className="status-badge" style={{ background: e.bg, color: e.color }}>{e.label}</span>
                  </td>
                  <td>
                    {q.conversacion && (
                      <button
                        className={pendiente ? "primary-btn small" : "ghost-btn small"}
                        onClick={() => onNavigate?.("mensajes-proveedor", { conversationId: q.conversacion.id })}
                      >
                        {pendiente ? "Responder" : "Ver detalle"}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {cotizaciones.length === 0 && <p className="ordenes-empty">Aún no recibes solicitudes.</p>}
      </div>
    </div>
  );
}
