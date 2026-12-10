import { FileBarChart, Download, Calendar } from "lucide-react";
import { availableReports, reportSummary } from "./mockData";
import "../Metricas/MetricasPage.css";
import "../Cotizaciones/Step1Productos.css";
import "./ReportesPage.css";

export default function ReportesPage() {
  return (
    <div className="reportes-page">
      <div className="reportes-header">
        <div>
          <h1 className="page-title">Reportes</h1>
          <p className="page-subtitle">
            Genera y descarga reportes de tu actividad
          </p>
        </div>
        <button className="metrics-date-btn">
          <Calendar size={16} strokeWidth={2} />
          Últimos 30 días
        </button>
      </div>

      <div className="reportes-summary">
        {reportSummary.map((s) => (
          <div key={s.label} className="reportes-summary-item">
            <p className="reportes-summary-value">{s.value}</p>
            <p className="reportes-summary-label">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="reportes-grid">
        {availableReports.map((r) => (
          <div key={r.id} className="chart-card reporte-card">
            <span className="reporte-card-icon">
              <FileBarChart size={18} strokeWidth={2} />
            </span>
            <h3 className="reporte-card-title">{r.title}</h3>
            <p className="reporte-card-desc">{r.description}</p>
            <p className="reporte-card-date">
              Última generación: {r.lastGenerated}
            </p>
            <button className="ghost-btn reporte-card-btn">
              <Download size={14} strokeWidth={2} />
              Descargar PDF
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
