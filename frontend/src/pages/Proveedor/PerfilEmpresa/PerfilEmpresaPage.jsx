import { useState } from "react";
import { Store, Star, Pencil, ShieldCheck } from "lucide-react";
import { useMiPerfil, editarPerfil } from "../../../services/catalogoService";
import "../../Ordenes/OrdenesPage.css";
import "./PerfilEmpresaPage.css";

const PLAZOS = ["Entrega 24 hrs", "Entrega 24-48 hrs", "Entrega 48-72 hrs"];

export default function PerfilEmpresaPage() {
  const c = useMiPerfil();
  const [editando, setEditando] = useState(false);
  const [f, setF] = useState({ descripcion: c.descripcion, entrega: c.entrega });

  const guardar = () => {
    editarPerfil({ descripcion: f.descripcion.trim() || c.descripcion, entrega: f.entrega });
    setEditando(false);
  };

  return (
    <div className="perfil-empresa-page">
      <div>
        <h1 className="page-title">Perfil de empresa</h1>
        <p className="page-subtitle">Así te ven los compradores en el catálogo</p>
      </div>

      <div className="chart-card perfil-card">
        <div className="perfil-card-top">
          <span className="perfil-avatar">
            <Store size={26} strokeWidth={2} />
          </span>
          <div className="perfil-card-info">
            <p className="perfil-card-name">{c.nombre}</p>
            <p className="perfil-card-location">{c.comuna}, {c.region ?? "Región Metropolitana"}</p>
            <p className="perfil-card-rating">
              <Star size={13} fill="currentColor" strokeWidth={0} />
              {c.calificacion} ({c.resenas} reseñas) · {c.entrega}
            </p>
          </div>
          {!editando && (
            <button className="ghost-btn" onClick={() => { setF({ descripcion: c.descripcion, entrega: c.entrega }); setEditando(true); }}>
              <Pencil size={14} strokeWidth={2} />
              Editar
            </button>
          )}
        </div>

        <div className="perfil-field">
          <p className="perfil-field-label">Categoría</p>
          <p className="perfil-field-value">{c.categoria}</p>
        </div>

        <div className="perfil-field">
          <p className="perfil-field-label">Verificación</p>
          <p className="perfil-field-value"><ShieldCheck size={13} style={{ verticalAlign: "-2px" }} /> {c.verificado ? `Empresa verificada · RUT ${c.rut}` : "Verificación pendiente"}</p>
        </div>

        {editando ? (
          <>
            <div className="perfil-field">
              <p className="perfil-field-label">Plazo de entrega</p>
              <select value={f.entrega} onChange={(e) => setF((p) => ({ ...p, entrega: e.target.value }))} className="perfil-input">
                {PLAZOS.map((p) => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div className="perfil-field">
              <p className="perfil-field-label">Descripción</p>
              <textarea rows={4} value={f.descripcion} onChange={(e) => setF((p) => ({ ...p, descripcion: e.target.value }))} className="perfil-input" />
            </div>
            <div className="perfil-actions">
              <button className="ghost-btn" onClick={() => setEditando(false)}>Cancelar</button>
              <button className="primary-btn" onClick={guardar}>Guardar cambios</button>
            </div>
          </>
        ) : (
          <div className="perfil-field">
            <p className="perfil-field-label">Descripción</p>
            <p className="perfil-field-value">{c.descripcion}</p>
          </div>
        )}
      </div>
    </div>
  );
}
