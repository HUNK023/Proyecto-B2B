import { ShieldCheck, ShieldAlert, Lock, Phone, Mail, ScrollText, Clock } from "lucide-react";
import { money, formatTime } from "./format";
import { ACCIONES } from "../../services/selectors";

export default function InfoPanel({ rol, conv, data }) {
  const esComprador = rol === "comprador";
  const contra = esComprador ? data.proveedor : data.comprador;
  const contactoVisible = data.orden?.estado === "entregada";

  return (
    <aside className="info-panel">
      <div className="info-block">
        <p className="info-name">{contra.nombre}</p>
        {esComprador ? (
          <>
            <p className="info-sub">{contra.comuna} · RUT {contra.rut}</p>
            <span className={`verify-badge${contra.verificado ? " is-ok" : ""}`}>
              {contra.verificado ? <ShieldCheck size={13} /> : <ShieldAlert size={13} />}
              {contra.verificado ? "Proveedor verificado" : "Verificación pendiente"}
            </span>
            <ul className="info-stats">
              <li><span>Cumplimiento</span><strong>{contra.cumplimiento}%</strong></li>
              <li><span>Responde en</span><strong>~{contra.respuesta_min} min</strong></li>
            </ul>
          </>
        ) : (
          <p className="info-sub">{contra.empresa}</p>
        )}
      </div>

      <div className="info-block">
        <p className="info-label">Datos de contacto</p>
        {contactoVisible ? (
          <ul className="contact-list">
            <li><Phone size={13} /> {contra.contacto.telefono}</li>
            <li><Mail size={13} /> {contra.contacto.email}</li>
          </ul>
        ) : (
          <p className="contact-locked"><Lock size={13} /> Se muestran cuando la orden sea entregada. Mientras tanto, conversen aquí para mantener el respaldo.</p>
        )}
      </div>

      {data.versiones.length > 0 && (
        <div className="info-block">
          <p className="info-label">Historial de precios · {data.cotizacion.id}</p>
          <ul className="version-list">
            {data.versiones.map((v) => (
              <li key={v.id} className={`is-${v.estado}`}>
                <span>v{v.version}</span>
                <strong>{money(v.total)}</strong>
                <em>{v.estado}</em>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="info-block">
        <p className="info-label"><ScrollText size={12} /> Registro de actividad</p>
        {data.auditoria.length === 0 ? (
          <p className="info-sub">Sin eventos todavía.</p>
        ) : (
          <ul className="audit-list">
            {data.auditoria.map((a) => (
              <li key={a.id}>
                <strong>{ACCIONES[a.accion] ?? a.accion}</strong>
                <span>{a.detalle}</span>
                <em><Clock size={10} /> {formatTime(a.creado_en)} · {a.actor_rol}</em>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
