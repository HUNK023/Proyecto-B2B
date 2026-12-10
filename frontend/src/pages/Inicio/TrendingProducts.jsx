import { TrendingUp } from "lucide-react";
import ProductImage from "../../components/ProductImage";
import { useCatalogo } from "../../services/catalogoService";
import "./TrendingProducts.css";

export default function TrendingProducts() {
  const trendingProducts = [...useCatalogo()].sort((a, b) => b.tendencia - a.tendencia).slice(0, 4);
  return (
    <section>
      <div className="section-header">
        <h3 className="section-title">Productos en tendencia</h3>
        <button className="link-btn">Ver todo</button>
      </div>
      <div className="trending-grid">
        {trendingProducts.map((p) => (
          <div key={p.id} className="trending-card">
            <div className="trending-card-image">
              <ProductImage name={p.nombre} iconSize={26} />
            </div>
            <p className="trending-card-name">{p.nombre}</p>
            <div className="trending-card-footer">
              <span className="trending-card-price">
                ${p.mejor.precio.toLocaleString("es-CL")}
              </span>
              <span className="trending-card-trend">
                <TrendingUp size={12} strokeWidth={2.5} />
                {p.tendencia > 0 ? `+${p.tendencia}%` : "Nuevo"}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
