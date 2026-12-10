import { Calendar } from "lucide-react";
import StatCard from "./StatCard";
import SavingsLineChart from "./SavingsLineChart";
import CategoryDonutChart from "./CategoryDonutChart";
import PriceComparisonChart from "./PriceComparisonChart";
import ActivityTable from "./ActivityTable";
import { statCards } from "./mockData";
import "./StatCard.css";
import "./MetricasPage.css";

export default function MetricasPage() {
  return (
    <div className="metrics-page">
      <div className="metrics-page-header">
        <div>
          <h1 className="metrics-page-title">Métricas e indicadores</h1>
          <p className="metrics-page-subtitle">
            Resumen del desempeño de tus compras y cotizaciones
          </p>
        </div>
        <button className="metrics-date-btn">
          <Calendar size={16} strokeWidth={2} />
          Últimos 30 días
        </button>
      </div>

      <div className="metrics-grid">
        {statCards.map((c) => (
          <StatCard key={c.label} {...c} />
        ))}
      </div>

      <div className="metrics-two-col">
        <SavingsLineChart />
        <CategoryDonutChart />
      </div>

      <PriceComparisonChart />

      <ActivityTable />
    </div>
  );
}
