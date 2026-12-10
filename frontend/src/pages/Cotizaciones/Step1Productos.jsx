import { useState } from "react";
import { Store, Truck, Star, Plus, X } from "lucide-react";
import { useCatalogo } from "../../services/catalogoService";
import "./Step1Productos.css";

export default function Step1Productos({ modelo, items, setItems, onSelectSupplier }) {
  const { productos: requestedProducts, suppliers, omitidos } = modelo;
  const resumenProveedor = modelo.resumen;
  const catalogo = useCatalogo();
  const [nuevo, setNuevo] = useState("");
  const disponibles = catalogo.filter((c) => !items.some((i) => i.sku === c.id));

  const setQty = (sku, qty) => setItems((prev) => prev.map((i) => (i.sku === sku ? { ...i, qty: Math.max(1, Number(qty) || 1) } : i)));
  const quitar = (sku) => setItems((prev) => prev.filter((i) => i.sku !== sku));
  const agregar = () => {
    if (!nuevo) return;
    setItems((prev) => [...prev, { sku: nuevo, qty: 1 }]);
    setNuevo("");
  };

  return (
    <div className="cotizacion-step">
      <div className="info-banner">
        <div className="info-banner-icons">
          <Store size={18} strokeWidth={2} />
          <Truck size={18} strokeWidth={2} />
        </div>
        <p>
          Compra en diferentes ferreterías pymes y recibe todo en un solo
          pedido. Nos encargamos de consolidar y coordinar las entregas.
        </p>
      </div>

      <div className="chart-card">
        <div className="section-header">
          <h3 className="chart-card-title">
            Productos solicitados ({requestedProducts.length})
          </h3>
          <div className="s1-add">
            <select value={nuevo} onChange={(e) => setNuevo(e.target.value)} aria-label="Producto a agregar">
              <option value="">Agregar producto…</option>
              {disponibles.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
            <button className="ghost-btn" onClick={agregar} disabled={!nuevo}><Plus size={14} /> Agregar</button>
          </div>
        </div>
        <table className="simple-table">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Cantidad</th>
              <th>Unidad</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {requestedProducts.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td><input className="s1-qty" type="number" min="1" value={p.qty} onChange={(e) => setQty(p.id, e.target.value)} aria-label={`Cantidad de ${p.name}`} /></td>
                <td>{p.unit}</td>
                <td><button className="s1-remove" onClick={() => quitar(p.id)} aria-label={`Quitar ${p.name}`}><X size={14} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {requestedProducts.length === 0 && <p className="s1-empty">Agrega al menos un producto para comparar ferreterías.</p>}
        {omitidos.length > 0 && <p className="s1-empty">Sin oferta disponible por ahora: {omitidos.join(", ")}.</p>}
      </div>

      <div>
        <h3 className="section-title">Cotización multi-proveedor</h3>
        <p className="section-subtitle">
          Selecciona los productos en las ferreterías que prefieras
        </p>

        <div className="supplier-list">
          {suppliers.map((s) => {
            const summary = resumenProveedor(s.id);
            return (
              <div
                key={s.id}
                className={`supplier-card${s.highlight ? " is-highlight" : ""}`}
              >
                <div className="supplier-card-info">
                  <span className="supplier-avatar">
                    <Store size={16} strokeWidth={2} />
                  </span>
                  <div>
                    <p className="supplier-name">{s.name}</p>
                    <p className="supplier-location">{s.location}</p>
                    {s.highlight && (
                      <span className="supplier-highlight-badge">
                        {s.highlight}
                      </span>
                    )}
                    <p className="supplier-rating">
                      <Star size={12} fill="currentColor" strokeWidth={0} />
                      {s.rating} ({s.reviews})
                      <span className="supplier-delivery">{s.delivery}</span>
                    </p>
                  </div>
                </div>

                <div className="supplier-card-offer">
                  <p className="supplier-card-label">
                    Productos que ofrece
                    <br />
                    {summary.offered} de {requestedProducts.length}
                  </p>
                  <div className="supplier-dots">
                    {requestedProducts.map((_, i) => (
                      <span
                        key={i}
                        className={`supplier-dot${
                          i < summary.offered ? " is-ok" : ""
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="supplier-card-total">
                  <p className="supplier-card-label">Total</p>
                  <p className="supplier-card-value">
                    ${summary.total.toLocaleString("es-CL")}
                  </p>
                </div>

                <div className="supplier-card-savings">
                  <p className="supplier-card-label">Ahorro vs. promedio</p>
                  <p className="supplier-card-savings-value">
                    {summary.savingsPct}%
                  </p>
                </div>

                <button
                  className="supplier-select-btn"
                  onClick={() => onSelectSupplier?.(s.id)}
                >
                  Ver y seleccionar
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="note-banner">
        Los tiempos de entrega pueden variar según la ferretería.
      </div>
    </div>
  );
}
