import { useState } from "react";
import { Store, Star, MessageCircle, Heart } from "lucide-react";
import { useProveedores, useFavoritos, alternarFavorito } from "../../services/catalogoService";
import { useOrdenesComprador } from "../../services/ordenesService";
import { abrirConsulta } from "../../services/mensajesService";
import "../Ordenes/OrdenesPage.css";
import "./ProveedoresPage.css";

const CATEGORIAS = ["Todos", "Herramientas", "Materiales", "Electricidad", "Pinturas"];

export default function ProveedoresPage({ onNavigate }) {
  const [category, setCategory] = useState("Todos");
  const proveedores = useProveedores();
  const ordenes = useOrdenesComprador();
  const favoritos = useFavoritos();

  const visible = category === "Todos" ? proveedores : proveedores.filter((s) => s.categoria === category);
  const compras = (id) => ordenes.filter((o) => o.proveedor_id === id && o.estado !== "cancelada").length;
  const esFav = (id) => favoritos.raw.some((f) => f.tipo === "proveedor" && f.ref_id === id);

  return (
    <div className="proveedores-page">
      <div>
        <h1 className="page-title">Proveedores</h1>
        <p className="page-subtitle">Ferreterías pymes con las que has trabajado o puedes cotizar</p>
      </div>

      <div className="ordenes-filters">
        {CATEGORIAS.map((c) => (
          <button key={c} className={`filter-chip${category === c ? " is-active" : ""}`} onClick={() => setCategory(c)}>
            {c}
          </button>
        ))}
      </div>

      <div className="proveedores-grid">
        {visible.map((s) => (
          <div key={s.id} className="chart-card proveedor-card">
            <div className="proveedor-card-top">
              <span className="supplier-avatar">
                <Store size={17} strokeWidth={2} />
              </span>
              <div>
                <p className="supplier-name">{s.nombre}</p>
                <p className="supplier-location">{s.comuna}</p>
              </div>
              <button className={`favorite-toggle corner${esFav(s.id) ? " is-active" : ""}`} onClick={() => alternarFavorito("proveedor", s.id)} aria-label="Guardar en favoritos">
                <Heart size={14} fill={esFav(s.id) ? "currentColor" : "none"} strokeWidth={esFav(s.id) ? 0 : 2} />
              </button>
            </div>

            <p className="proveedor-rating">
              <Star size={12} fill="currentColor" strokeWidth={0} />
              {s.calificacion} ({s.resenas}) · {s.entrega}
            </p>

            <div className="proveedor-card-footer">
              <span className="proveedor-orders">{compras(s.id)} compras realizadas</span>
              <button className="ghost-btn small proveedor-msg-btn" onClick={() => onNavigate?.("mensajes", { conversationId: abrirConsulta({ proveedor_id: s.id }) })}>
                <MessageCircle size={13} strokeWidth={2} />
                Mensaje
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
