import ProductImage from "../../components/ProductImage";
import { useCatalogo } from "../../services/catalogoService";
import "./RecommendationsSection.css";

export default function RecommendationsSection() {
  // Simulación: recomienda los productos con mayor tendencia (después lo reemplaza el modelo real)
  const recommendations = [...useCatalogo()].sort((a, b) => b.tendencia - a.tendencia).slice(0, 4);
  return (
    <section>
      <div className="section-header">
        <h3 className="section-title">Recomendaciones para ti</h3>
        <button className="link-btn">Ver todas</button>
      </div>
      <p className="section-subtitle">
        Basado en tu historial de compras y comportamiento
      </p>

      <div className="reco-grid">
        {recommendations.map((r) => (
          <div key={r.id} className="reco-card">
            <span className="reco-badge">Recomendado</span>
            <div className="reco-card-image">
              <ProductImage name={r.nombre} iconSize={26} />
            </div>
            <p className="reco-card-name">{r.nombre}</p>
            <p className="reco-card-supplier">{r.mejor.proveedor.nombre}</p>
            <p className="reco-card-price">
              ${r.mejor.precio.toLocaleString("es-CL")}
            </p>
            <p className="reco-card-tag">Precio competitivo</p>
            <button className="ghost-btn reco-card-btn">Ver cotización</button>
          </div>
        ))}
      </div>
    </section>
  );
}
