import { useMemo, useState } from "react";
import { Truck, CalendarDays, MapPin, ShieldCheck, CheckCircle2, AlertTriangle, MessageSquare } from "lucide-react";
import { agrupar } from "./calc";
import { enviarSolicitud } from "../../services/cotizacionesService";
import "./Step3Resumen.css";

const COMUNAS = ["Santiago", "Maipú", "Pudahuel", "Quilicura", "Providencia", "Las Condes", "Ñuñoa", "La Florida", "Puente Alto", "San Bernardo"];
const money = (n) => `$${n.toLocaleString("es-CL")}`;

const isoEnDias = (d) => {
  const x = new Date();
  x.setDate(x.getDate() + d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
};

export default function Step3Resumen({ modelo, selection, onBack, onNavigate, onReset }) {
  const { productos: requestedProducts, suppliers } = modelo;
  const grouped = useMemo(() => agrupar(modelo, selection), [modelo, selection]);
  const total = Object.values(grouped).reduce((s, g) => s + g.total, 0);
  const ahorro = Math.max(0, Math.round(modelo.referenciaTotal() - total));
  const hoy = isoEnDias(0);

  const [entrega, setEntrega] = useState({ direccion: "", comuna: "Maipú", fecha: isoEnDias(2), notas: "" });
  const [acepta, setAcepta] = useState(false);
  const [error, setError] = useState("");
  const [enviadas, setEnviadas] = useState(null);

  const set = (k) => (e) => {
    setEntrega((p) => ({ ...p, [k]: e.target.value }));
    if (error) setError("");
  };

  const enviar = () => {
    if (!entrega.direccion.trim()) return setError("Indica la dirección de entrega.");
    if (!entrega.fecha || entrega.fecha < hoy) return setError("La fecha de entrega no puede ser anterior a hoy.");
    if (!acepta) return setError("Debes aceptar las condiciones para enviar la solicitud.");

    const grupos = Object.entries(grouped).map(([sid, g]) => ({
      proveedor_id: sid,
      lineas: g.lines.map((l) => ({
        producto_id: l.oferta.id,
        nombre: l.product.name,
        cantidad: l.product.qty,
        precio_referencia: l.unit,
      })),
    }));
    const r = enviarSolicitud({ grupos, entrega: { ...entrega, direccion: entrega.direccion.trim(), notas: entrega.notas.trim() } });
    if (!r.ok) return setError(r.error);
    setEnviadas(r.creadas);
  };

  if (enviadas) {
    return (
      <div className="chart-card s3-success">
        <CheckCircle2 size={44} strokeWidth={1.6} className="s3-success-icon" />
        <h3 className="chart-card-title">¡Solicitud enviada!</h3>
        <p className="s3-muted">
          Enviamos tu solicitud a {enviadas.length} {enviadas.length === 1 ? "ferretería" : "ferreterías"}. Responderán con una oferta
          dentro de la conversación, y cada precio quedará registrado.
        </p>
        <ul className="s3-success-list">
          {enviadas.map((c) => {
            const s = suppliers.find((x) => x.id === c.proveedor_id);
            return (
              <li key={c.cotizacion_id}>
                <strong>{c.cotizacion_id}</strong>
                <span>{s?.name}</span>
              </li>
            );
          })}
        </ul>
        <div className="wizard-actions">
          <button className="ghost-btn" onClick={onReset}>Nueva cotización</button>
          <button className="primary-btn s3-btn-icon" onClick={() => onNavigate?.("mensajes", { conversationId: enviadas[0].conversacion_id })}>
            <MessageSquare size={15} /> Ver conversaciones
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cotizacion-step">
      <div>
        <h3 className="section-title">Revisa y envía tu solicitud</h3>
        <p className="section-subtitle">
          Enviaremos una solicitud por separado a cada ferretería seleccionada. Ellas responderán con su oferta final.
        </p>
      </div>

      <div className="s3-layout">
        <div className="s3-left">
          {Object.entries(grouped).map(([sid, g]) => {
            const s = suppliers.find((x) => x.id === sid);
            return (
              <div key={sid} className="chart-card s3-supplier">
                <div className="s3-supplier-head">
                  <span className="supplier-avatar"><Truck size={15} strokeWidth={2} /></span>
                  <div className="s3-supplier-title">
                    <p className="supplier-name">{s.name}</p>
                    <p className="supplier-location">{s.location}</p>
                  </div>
                  <span className="delivery-badge">{s.delivery}</span>
                </div>
                <table className="s3-lines">
                  <thead>
                    <tr><th>Producto</th><th>Cant.</th><th>Precio unit.</th><th>Subtotal</th></tr>
                  </thead>
                  <tbody>
                    {g.lines.map((l) => (
                      <tr key={l.product.id}>
                        <td>{l.product.name}</td>
                        <td>{l.product.qty} <span className="s3-muted">{l.product.unit.toLowerCase()}</span></td>
                        <td>{money(l.unit)}</td>
                        <td>{money(l.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr><td colSpan={3}>Subtotal {s.name.replace("Ferretería ", "")}</td><td>{money(g.total)}</td></tr>
                  </tfoot>
                </table>
              </div>
            );
          })}
        </div>

        <div className="s3-right">
          <div className="chart-card s3-form">
            <h3 className="chart-card-title">Datos de entrega</h3>
            <label className="s3-field">
              <span><MapPin size={12} /> Dirección</span>
              <input value={entrega.direccion} onChange={set("direccion")} placeholder="Ej: Av. Los Pajaritos 1234" />
            </label>
            <div className="s3-row">
              <label className="s3-field">
                <span>Comuna</span>
                <select value={entrega.comuna} onChange={set("comuna")}>
                  {COMUNAS.map((c) => <option key={c}>{c}</option>)}
                </select>
              </label>
              <label className="s3-field">
                <span><CalendarDays size={12} /> Necesito antes del</span>
                <input type="date" min={hoy} value={entrega.fecha} onChange={set("fecha")} />
              </label>
            </div>
            <label className="s3-field">
              <span>Notas para las ferreterías (opcional)</span>
              <textarea rows={3} value={entrega.notas} onChange={set("notas")} placeholder="Ej: Se recibe en horario de obra, de 8:00 a 17:00." />
            </label>
          </div>

          <div className="chart-card total-card">
            <div className="total-row"><span>Productos</span><strong>{requestedProducts.length}</strong></div>
            <div className="total-row"><span>Ferreterías</span><strong>{Object.keys(grouped).length}</strong></div>
            <div className="total-row"><span>Despacho</span><strong>Se confirma en la oferta</strong></div>
            <div className="total-row"><span>Ahorro vs. promedio</span><strong className="is-green">{money(ahorro)}</strong></div>
            <div className="total-row s3-grand"><span>Total estimado</span><strong>{money(total)}</strong></div>
          </div>

          <label className="s3-terms">
            <input type="checkbox" checked={acepta} onChange={(e) => { setAcepta(e.target.checked); if (error) setError(""); }} />
            <span>Entiendo que el total es estimado: cada ferretería enviará una oferta, y el precio acordado queda registrado en la plataforma.</span>
          </label>

          {error && <div className="thread-warning s3-error"><AlertTriangle size={14} /> {error}</div>}
        </div>
      </div>

      <div className="wizard-actions">
        <button className="ghost-btn" onClick={onBack}>Volver a comparar</button>
        <button className="primary-btn" onClick={enviar}>
          Enviar solicitud a {Object.keys(grouped).length} {Object.keys(grouped).length === 1 ? "ferretería" : "ferreterías"}
        </button>
      </div>
      <p className="lock-note"><ShieldCheck size={12} /> Tu dirección solo la verán las ferreterías seleccionadas. La negociación se mantiene dentro de Abantra.</p>
    </div>
  );
}
