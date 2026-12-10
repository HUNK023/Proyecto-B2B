import { useMemo } from "react";
import { Truck } from "lucide-react";
import { agrupar } from "./calc";
import "./Step2Comparar.css";

export default function Step2Comparar({ modelo, selection, setSeleccion, onBack, onContinue }) {
  const { productos: requestedProducts, suppliers } = modelo;
  const subtotals = useMemo(() => {
    const totals = Object.fromEntries(suppliers.map((s) => [s.id, 0]));
    requestedProducts.forEach((p) => {
      suppliers.forEach((s) => {
        const t = modelo.lineTotal(p, s.id);
        if (t != null) totals[s.id] += t;
      });
    });
    return totals;
  }, [modelo]);

  const grouped = useMemo(() => agrupar(modelo, selection), [modelo, selection]);

  const totalEstimado = Object.values(grouped).reduce((s, g) => s + g.total, 0);
  const promedioReferencia = modelo.referenciaTotal();
  const savingsAmount = Math.max(0, Math.round(promedioReferencia - totalEstimado));
  const savingsPct = promedioReferencia
    ? ((savingsAmount / promedioReferencia) * 100).toFixed(1)
    : 0;

  return (
    <div className="cotizacion-step">
      <div>
        <h3 className="section-title">
          Selecciona en qué ferretería comprar cada producto
        </h3>
        <p className="section-subtitle">
          Elige la mejor opción para cada producto. Puedes comprar en
          múltiples ferreterías. Los precios mostrados son por unidad.
        </p>
      </div>

      <div className="chart-card compare-table-card">
        <div className="compare-table-wrap">
          <table className="compare-table">
            <thead>
              <tr>
                <th className="compare-col-product">Producto</th>
                <th>Cantidad</th>
                {suppliers.map((s) => (
                  <th key={s.id}>
                    <div className="compare-supplier-head">
                      <span className="supplier-avatar small">
                        {s.name[11]}
                      </span>
                      <span>
                        {s.name.replace("Ferretería ", "")}
                        <br />
                        <span className="compare-supplier-location">
                          {s.location}
                        </span>
                      </span>
                    </div>
                    {s.highlight && (
                      <span className="supplier-highlight-badge">
                        {s.highlight}
                      </span>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {requestedProducts.map((p) => (
                <tr key={p.id}>
                  <td className="compare-col-product">{p.name}</td>
                  <td>
                    {p.qty}
                    <br />
                    <span className="compare-supplier-location">{p.unit}</span>
                  </td>
                  {suppliers.map((s) => {
                    const price = modelo.precio(p.id, s.id);
                    const isSelected = selection[p.id] === s.id;
                    return (
                      <td key={s.id}>
                        {price == null ? (
                          <span className="compare-unavailable">
                            No disponible
                          </span>
                        ) : (
                          <label className="compare-price-option">
                            <span>${price.toLocaleString("es-CL")}</span>
                            <input
                              type="radio"
                              name={`product-${p.id}`}
                              checked={isSelected}
                              onChange={() => setSeleccion(p.id, s.id)}
                            />
                          </label>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td className="compare-col-product">Subtotal por ferretería</td>
                <td />
                {suppliers.map((s) => (
                  <td key={s.id} className="compare-subtotal">
                    ${subtotals[s.id].toLocaleString("es-CL")}
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <div className="summary-layout">
        <div className="chart-card">
          <div className="section-header">
            <h3 className="chart-card-title">Resumen de tu compra</h3>
            <button className="ghost-btn small">Ver detalle por producto</button>
          </div>
          <div className="summary-supplier-list">
            {Object.entries(grouped).map(([supplierId, g]) => {
              const s = suppliers.find((x) => x.id === supplierId);
              return (
                <div key={supplierId} className="summary-supplier-row">
                  <span className="supplier-avatar">
                    <Truck size={15} strokeWidth={2} />
                  </span>
                  <div className="summary-supplier-info">
                    <p className="supplier-name">{s.name}</p>
                    <p className="supplier-location">{s.location}</p>
                    <span className="delivery-badge">{s.delivery}</span>
                  </div>
                  <div className="summary-supplier-meta">
                    <p className="supplier-card-label">{g.count} productos</p>
                    <p className="supplier-card-value">
                      ${g.total.toLocaleString("es-CL")}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="chart-card total-card">
          <div className="total-row">
            <span>Total estimado</span>
            <strong>${totalEstimado.toLocaleString("es-CL")}</strong>
          </div>
          <div className="total-row">
            <span>Ahorro total vs. promedio</span>
            <strong className="is-green">
              ${savingsAmount.toLocaleString("es-CL")} ({savingsPct}%)
            </strong>
          </div>
          <div className="total-row">
            <span>Entrega estimada total</span>
            <strong>24-48 hrs</strong>
          </div>
        </div>
      </div>

      <div className="info-banner">
        <div className="info-banner-icons">
          <Truck size={18} strokeWidth={2} />
        </div>
        <p>
          Consolidamos tus compras en diferentes ferreterías y te entregamos
          todo junto. Puedes pagar todo en un solo pago.
        </p>
      </div>

      <div className="wizard-actions">
        <button className="ghost-btn" onClick={onBack}>
          Cancelar cotización
        </button>
        <button className="primary-btn" onClick={onContinue}>
          Continuar y enviar solicitud
        </button>
      </div>
      <p className="lock-note">
        🔒 Tus datos están protegidos. Solo las ferreterías seleccionadas
        verán tu solicitud.
      </p>
    </div>
  );
}
