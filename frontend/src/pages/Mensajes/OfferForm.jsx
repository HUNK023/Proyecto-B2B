import { useState } from "react";
import { money } from "./format";
import { calcularTotal } from "../../data/seed";

// Prellena con la última versión; si no hay, con lo solicitado y el precio de catálogo.
export default function OfferForm({ cotizacion, versiones, productos, onEnviar, onCancelar }) {
  const ultima = versiones[versiones.length - 1];
  const [items, setItems] = useState(() =>
    ultima
      ? ultima.items.map((i) => ({ ...i }))
      : cotizacion.items_solicitados.map((i) => ({
          ...i,
          precio_unitario: i.precio_referencia ?? productos.find((p) => p.id === i.producto_id)?.precio ?? 0,
        }))
  );

  const setPrecio = (idx, valor) =>
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, precio_unitario: Math.max(0, Number(valor) || 0) } : it)));

  return (
    <div className="offer-form">
      <p className="offer-form-title">{ultima ? `Nueva versión ${ultima.version + 1}` : "Primera oferta"} · {cotizacion.id}</p>
      {items.map((it, idx) => (
        <div className="offer-form-row" key={it.producto_id}>
          <span>{it.cantidad} × {it.nombre}</span>
          <input type="number" min="0" value={it.precio_unitario} onChange={(e) => setPrecio(idx, e.target.value)} />
        </div>
      ))}
      <div className="offer-form-foot">
        <strong>Total: {money(calcularTotal(items))}</strong>
        <div>
          <button className="ghost-btn" onClick={onCancelar}>Cancelar</button>
          <button className="primary-btn" onClick={() => onEnviar(items)}>Enviar oferta</button>
        </div>
      </div>
    </div>
  );
}
