import { ShoppingCart, Package, CircleDollarSign } from "lucide-react";
import { purchasePatterns } from "./mockData";
import "./PurchasePatterns.css";

const icons = {
  cart: ShoppingCart,
  box: Package,
  coin: CircleDollarSign,
};

export default function PurchasePatterns() {
  return (
    <section>
      <h3 className="section-title">Patrones de compra detectados</h3>
      <p className="section-subtitle">
        Insights basados en el análisis de tus datos
      </p>

      <div className="pattern-grid">
        {purchasePatterns.map((p) => {
          const Icon = icons[p.icon];
          return (
            <div key={p.id} className="chart-card pattern-card">
              <span className="pattern-card-icon">
                <Icon size={17} strokeWidth={2} />
              </span>
              <p className="pattern-card-title">{p.title}</p>
              <p className="pattern-card-desc">{p.description}</p>
              <p className="pattern-card-suggestion">{p.suggestion}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
