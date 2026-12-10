import { useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useCategorias, agregarProducto, actualizarProducto } from "../../../services/catalogoService";
import { useDb } from "../../../services/useDb";
import "./ProductFormModal.css";

const UNIDADES = ["Unidad", "Caja", "Saco", "Galón", "Rollo", "Kilo", "Metro"];
const norm = (t) => t.trim().toLowerCase();

// `producto` = fila a editar (solo precio y stock); sin `producto` = agregar uno nuevo
export default function ProductFormModal({ producto, onClose }) {
  const categorias = useCategorias();
  const db = useDb();
  const editando = Boolean(producto);

  const [f, setF] = useState({
    nombre: producto?.base.nombre ?? "",
    categoria_id: producto?.base.categoria_id ?? categorias[0]?.id,
    unidad: producto?.base.unidad ?? "Unidad",
    precio: producto?.precio ?? "",
    stock: producto?.stock ?? "",
  });
  const [error, setError] = useState("");
  const set = (k) => (e) => { setF((p) => ({ ...p, [k]: e.target.value })); setError(""); };

  const existente = !editando && db.catalogo.find((c) => norm(c.nombre) === norm(f.nombre));

  const guardar = () => {
    const precio = Number(f.precio), stock = Number(f.stock);
    if (editando) {
      if (!(precio > 0) || !(stock >= 0)) return setError("Revisa el precio y el stock.");
      actualizarProducto(producto.id, { precio, stock });
      return onClose();
    }
    const r = agregarProducto({ nombre: f.nombre, categoria_id: f.categoria_id, unidad: f.unidad, precio, stock });
    if (!r.ok) return setError(r.error);
    onClose();
  };

  return createPortal(
    <div className="pf-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="pf-modal" role="dialog" aria-modal="true" aria-label={editando ? "Editar producto" : "Agregar producto"}>
        <div className="pf-head">
          <h3>{editando ? "Editar producto" : "Agregar producto"}</h3>
          <button className="pf-close" onClick={onClose} aria-label="Cerrar"><X size={16} /></button>
        </div>

        <label className="pf-field">
          <span>Nombre del producto</span>
          <input list="pf-nombres" value={f.nombre} onChange={set("nombre")} disabled={editando} placeholder="Ej: Martillo carpintero 16 oz" />
          <datalist id="pf-nombres">{db.catalogo.map((c) => <option key={c.id} value={c.nombre} />)}</datalist>
        </label>

        {existente && <p className="pf-hint">Este producto ya existe en el catálogo: se sumará tu oferta y los compradores podrán compararla con las demás ferreterías.</p>}

        {!editando && !existente && (
          <div className="pf-row">
            <label className="pf-field">
              <span>Categoría</span>
              <select value={f.categoria_id} onChange={set("categoria_id")}>
                {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
              </select>
            </label>
            <label className="pf-field">
              <span>Unidad de venta</span>
              <select value={f.unidad} onChange={set("unidad")}>
                {UNIDADES.map((u) => <option key={u}>{u}</option>)}
              </select>
            </label>
          </div>
        )}

        <div className="pf-row">
          <label className="pf-field">
            <span>Precio por unidad (CLP)</span>
            <input type="number" min="1" value={f.precio} onChange={set("precio")} placeholder="Ej: 12990" />
          </label>
          <label className="pf-field">
            <span>Stock</span>
            <input type="number" min="0" value={f.stock} onChange={set("stock")} placeholder="Ej: 20" />
          </label>
        </div>

        {error && <p className="pf-error">{error}</p>}

        <div className="pf-actions">
          <button className="ghost-btn" onClick={onClose}>Cancelar</button>
          <button className="primary-btn" onClick={guardar}>{editando ? "Guardar cambios" : "Agregar al catálogo"}</button>
        </div>
      </div>
    </div>,
    document.body
  );
}
