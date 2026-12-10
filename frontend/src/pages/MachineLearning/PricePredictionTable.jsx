import { TrendingDown, TrendingUp, Minus } from "lucide-react";
import { pricePredictions } from "./mockData";
import "./PricePredictionTable.css";

const trendStyles = {
  Bajando: { icon: TrendingDown, bg: "var(--green-50)", color: "var(--green-600)" },
  Subiendo: { icon: TrendingUp, bg: "var(--red-50)", color: "var(--red-600)" },
  Estable: { icon: Minus, bg: "#eef2ff", color: "#4338ca" },
};

export default function PricePredictionTable() {
  return (
    <div className="chart-card">
      <div className="section-header">
        <h3 className="chart-card-title">Predicción de precio</h3>
        <button className="link-btn">Ver todas</button>
      </div>
      <p className="chart-card-subtitle">
        Tendencia estimada para las próximas 4 semanas
      </p>

      <table className="simple-table prediction-table">
        <thead>
          <tr>
            <th>Producto</th>
            <th>Tendencia</th>
            <th>Confianza del modelo</th>
            <th>Precio estimado próxima semana</th>
          </tr>
        </thead>
        <tbody>
          {pricePredictions.map((p) => {
            const trend = trendStyles[p.trend];
            const Icon = trend.icon;
            return (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>
                  <span
                    className="trend-chip"
                    style={{ background: trend.bg, color: trend.color }}
                  >
                    <Icon size={13} strokeWidth={2.5} />
                    {p.trend} {p.trendPct}
                  </span>
                </td>
                <td>
                  <div className="confidence-bar">
                    <div
                      className="confidence-bar-fill"
                      style={{ width: `${p.confidence}%` }}
                    />
                  </div>
                  <span className="confidence-pct">{p.confidence}%</span>
                </td>
                <td>
                  <strong>${p.predictedPrice.toLocaleString("es-CL")}</strong>
                  <br />
                  <span className="prediction-current">
                    Actual: ${p.currentPrice.toLocaleString("es-CL")}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
