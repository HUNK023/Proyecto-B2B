import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { savingsByCategory } from "./mockData";
import "./CategoryDonutChart.css";

export default function CategoryDonutChart() {
  const total = savingsByCategory.reduce((sum, c) => sum + c.value, 0);

  return (
    <div className="chart-card">
      <h3 className="chart-card-title">Ahorro por categoría</h3>
      <p className="chart-card-subtitle">Distribución del ahorro total</p>

      <div className="donut-layout">
        <div className="donut-chart-wrap">
          <ResponsiveContainer width={140} height={140}>
            <PieChart>
              <Pie
                data={savingsByCategory}
                dataKey="value"
                innerRadius={45}
                outerRadius={65}
                paddingAngle={2}
              >
                {savingsByCategory.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => `$${v.toLocaleString("es-CL")}`} />
            </PieChart>
          </ResponsiveContainer>
          <div className="donut-center">
            <span className="donut-center-value">
              ${total.toLocaleString("es-CL")}
            </span>
            <span className="donut-center-label">Total ahorro</span>
          </div>
        </div>

        <ul className="donut-legend">
          {savingsByCategory.map((c) => (
            <li key={c.name}>
              <span className="donut-legend-dot" style={{ background: c.color }} />
              <span className="donut-legend-name">{c.name}</span>
              <span className="donut-legend-value">
                ${c.value.toLocaleString("es-CL")} ({c.share})
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
