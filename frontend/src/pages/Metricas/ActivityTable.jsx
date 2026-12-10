import { Info } from "lucide-react";
import { recentActivity } from "./mockData";
import "./ActivityTable.css";

export default function ActivityTable() {
  return (
    <div className="chart-card">
      <h3 className="chart-card-title">Actividad reciente</h3>
      <div className="activity-table-wrap">
        <table className="activity-table">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Actividad</th>
              <th>Detalle</th>
              <th className="align-right">Ahorro estimado</th>
            </tr>
          </thead>
          <tbody>
            {recentActivity.map((row, i) => (
              <tr key={i}>
                <td>{row.date}</td>
                <td>{row.activity}</td>
                <td>{row.detail}</td>
                <td className="align-right">{row.savings}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="activity-note">
        <Info size={15} strokeWidth={2} />
        <span>
          Los ahorros son estimados en base a la diferencia entre el mejor
          precio y tu última compra registrada.
        </span>
      </div>
    </div>
  );
}
