import { useEffect, useRef, useState } from "react";
import { Send, Store, User, Globe, Lock, FileText, AlertTriangle, PackageCheck } from "lucide-react";
import OfferCard from "./OfferCard";
import OfferForm from "./OfferForm";
import { formatHour } from "./format";
import { enviarMensaje, enviarOferta, responderOferta, pedirCotizacion, marcarEntregada } from "../../services/mensajesService";

export default function ChatPanel({ rol, conv, data }) {
  const esComprador = rol === "comprador";
  const [texto, setTexto] = useState("");
  const [error, setError] = useState("");
  const [verOferta, setVerOferta] = useState(false);
  const [verCotizar, setVerCotizar] = useState(false);
  const [cantidad, setCantidad] = useState(1);
  const fin = useRef(null);

  useEffect(() => {
    fin.current?.scrollIntoView({ block: "end" });
  }, [data.mensajes.length, conv.id]);

  const enviar = () => {
    const r = enviarMensaje({ conversacion_id: conv.id, rol, texto });
    if (r.ok) {
      setTexto("");
      setError("");
    } else if (r.error) setError(r.error);
  };

  const hayVigente = data.versiones.some((v) => v.estado === "vigente");
  const puedeOfertar = !esComprador && conv.tipo === "pedido" && !conv.orden_id && !hayVigente;
  const puedeCotizar = esComprador && conv.tipo === "consulta" && conv.referencia.tipo === "producto";
  const puedeEntregar = !esComprador && data.orden && !["entregada", "cancelada"].includes(data.orden.estado);

  return (
    <div className="thread-panel">
      <div className="thread-header">
        <span className="supplier-avatar">
          {esComprador ? <Store size={15} strokeWidth={2} /> : <User size={15} strokeWidth={2} />}
        </span>
        <div className="thread-header-text">
          <span className="thread-header-name">{conv.contraparte.nombre}</span>
          <span className="thread-header-ref">
            {conv.tipo === "consulta" ? (conv.visibilidad === "publica" ? <Globe size={11} /> : <Lock size={11} />) : <FileText size={11} />}
            {conv.referencia.etiqueta}
            {conv.tipo === "consulta" && ` · Consulta ${conv.visibilidad}`}
          </span>
        </div>
        {puedeEntregar && (
          <button className="ghost-btn thread-header-btn" onClick={() => marcarEntregada({ conversacion_id: conv.id })}>
            <PackageCheck size={14} /> Marcar entregada
          </button>
        )}
      </div>

      <div className="thread-body">
        {data.mensajes.map((m) => {
          if (m.tipo === "sistema") return <div key={m.id} className="thread-system">{m.texto}</div>;
          const mio = m.autor_rol === rol;
          if (m.tipo === "oferta") {
            return (
              <div key={m.id} className={`thread-offer ${mio ? "is-me" : "is-them"}`}>
                <OfferCard
                  version={data.versionPorId[m.version_id]}
                  esComprador={esComprador}
                  onAceptar={() => responderOferta({ conversacion_id: conv.id, version_id: m.version_id, aceptar: true })}
                  onRechazar={() => responderOferta({ conversacion_id: conv.id, version_id: m.version_id, aceptar: false })}
                />
                <span className="thread-bubble-time">{formatHour(m.creado_en)}</span>
              </div>
            );
          }
          return (
            <div key={m.id} className={`thread-bubble is-${mio ? "me" : "them"}`}>
              <p className="thread-bubble-text">{m.texto}</p>
              <span className="thread-bubble-time">{formatHour(m.creado_en)}</span>
            </div>
          );
        })}
        <div ref={fin} />
      </div>

      {verOferta && data.cotizacion && (
        <OfferForm
          cotizacion={data.cotizacion}
          versiones={data.versiones}
          productos={data.productos}
          onCancelar={() => setVerOferta(false)}
          onEnviar={(items) => {
            enviarOferta({ conversacion_id: conv.id, items });
            setVerOferta(false);
          }}
        />
      )}

      {verCotizar && (
        <div className="offer-form">
          <p className="offer-form-title">Solicitar cotización formal · {conv.referencia.etiqueta}</p>
          <div className="offer-form-row">
            <span>Cantidad</span>
            <input type="number" min="1" value={cantidad} onChange={(e) => setCantidad(Math.max(1, Number(e.target.value) || 1))} />
          </div>
          <div className="offer-form-foot">
            <span className="offer-note">La consulta pasará a la pestaña Pedidos.</span>
            <div>
              <button className="ghost-btn" onClick={() => setVerCotizar(false)}>Cancelar</button>
              <button className="primary-btn" onClick={() => { pedirCotizacion({ conversacion_id: conv.id, cantidad }); setVerCotizar(false); }}>
                Pedir cotización
              </button>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="thread-warning">
          <AlertTriangle size={14} /> {error}
        </div>
      )}

      <div className="thread-input">
        {puedeCotizar && !verCotizar && (
          <button className="ghost-btn" onClick={() => setVerCotizar(true)}>Pedir cotización</button>
        )}
        {puedeOfertar && !verOferta && (
          <button className="ghost-btn" onClick={() => setVerOferta(true)}>{data.versiones.length ? "Nueva oferta" : "Enviar oferta"}</button>
        )}
        <input
          type="text"
          value={texto}
          placeholder="Escribe un mensaje..."
          onChange={(e) => { setTexto(e.target.value); if (error) setError(""); }}
          onKeyDown={(e) => e.key === "Enter" && enviar()}
        />
        <button className="thread-send-btn" onClick={enviar} aria-label="Enviar">
          <Send size={16} strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}
