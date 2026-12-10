import { Sparkles } from "lucide-react";
import RecommendationsSection from "./RecommendationsSection";
import PricePredictionTable from "./PricePredictionTable";
import PurchasePatterns from "./PurchasePatterns";
import "../Metricas/StatCard.css";
import "../Cotizaciones/Step1Productos.css";
import "./MachineLearningPage.css";

export default function MachineLearningPage() {
  return (
    <div className="ml-page">
      <div>
        <h1 className="page-title">Machine Learning</h1>
        <p className="page-subtitle">
          Predicciones y recomendaciones inteligentes para tu negocio
        </p>
      </div>

      <RecommendationsSection />
      <PricePredictionTable />
      <PurchasePatterns />

      <div className="info-banner">
        <div className="info-banner-icons">
          <Sparkles size={18} strokeWidth={2} />
        </div>
        <p>
          Los modelos de Machine Learning se actualizan diariamente con
          nuevos datos del mercado.
        </p>
      </div>
    </div>
  );
}
