import { useMemo, useState } from "react";
import { Search, Store, User, ShieldCheck } from "lucide-react";
import { formatTime } from "./format";

const TABS = [
  { id: "consulta", label: "Consultas" },
  { id: "pedido", label: "Pedidos" },
];

export default function ConversationList({ conversaciones, activeId, onSelect }) {
  const [tab, setTab] = useState("pedido");
  const [q, setQ] = useState("");
  const [soloNoLeidos, setSoloNoLeidos] = useState(false);

  const cuentaNoLeidos = (tipo) =>
    conversaciones.filter((c) => c.tipo === tipo).reduce((s, c) => s + c.noLeidos, 0);

  const visibles = useMemo(
    () =>
      conversaciones.filter(
        (c) =>
          c.tipo === tab &&
          (!soloNoLeidos || c.noLeidos > 0) &&
          `${c.contraparte.nombre} ${c.referencia.etiqueta}`.toLowerCase().includes(q.toLowerCase())
      ),
    [conversaciones, tab, q, soloNoLeidos]
  );

  return (
    <div className="conv-list">
      <div className="conv-tabs">
        {TABS.map((t) => (
          <button key={t.id} className={`conv-tab${tab === t.id ? " is-active" : ""}`} onClick={() => setTab(t.id)}>
            {t.label}
            {cuentaNoLeidos(t.id) > 0 && <span className="conv-tab-dot">{cuentaNoLeidos(t.id)}</span>}
          </button>
        ))}
      </div>

      <div className="conv-search">
        <Search size={14} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar conversación..." />
      </div>

      <label className="conv-unread-filter">
        <input type="checkbox" checked={soloNoLeidos} onChange={(e) => setSoloNoLeidos(e.target.checked)} />
        Solo no leídas
      </label>

      <div className="conv-rows">
        {visibles.length === 0 && <p className="conv-empty">No hay conversaciones aquí.</p>}
        {visibles.map((c) => {
          const esProveedor = "comuna" in c.contraparte;
          return (
            <button key={c.id} className={`conv-row${c.id === activeId ? " is-active" : ""}`} onClick={() => onSelect(c.id)}>
              <span className="supplier-avatar">
                {esProveedor ? <Store size={15} strokeWidth={2} /> : <User size={15} strokeWidth={2} />}
              </span>
              <div className="conv-row-body">
                <div className="conv-row-top">
                  <span className="conv-row-name">
                    {c.contraparte.nombre}
                    {c.contraparte.verificado && <ShieldCheck size={12} className="verified-icon" />}
                  </span>
                  <span className="conv-row-time">{c.ultimo ? formatTime(c.ultimo.creado_en) : ""}</span>
                </div>
                <p className="conv-row-ref">{c.referencia.etiqueta}</p>
                <p className="conv-row-preview">
                  {c.ultimo ? (c.ultimo.tipo === "oferta" ? "Nueva oferta de precio" : c.ultimo.texto) : "Sin mensajes"}
                </p>
              </div>
              {c.noLeidos > 0 && <span className="conv-row-unread">{c.noLeidos}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
