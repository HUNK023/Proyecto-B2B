import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { savingsOverTime } from "./mockData";

export default function SavingsLineChart() {
  return (
    <div className="chart-card">
      <h3 className="chart-card-title">Ahorro estimado en el tiempo</h3>
      <p className="chart-card-subtitle">Este período vs. período anterior</p>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={savingsOverTime} margin={{ left: -10 }}>
          <CartesianGrid stroke="#eef0f3" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 12, fill: "#6b7280" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 12, fill: "#6b7280" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `$${v} mil`}
          />
          <Tooltip formatter={(v) => `$${v} mil`} />
          <Line
            type="monotone"
            dataKey="actual"
            stroke="#f97316"
            strokeWidth={2.5}
            dot={false}
            name="Este período"
          />
          <Line
            type="monotone"
            dataKey="anterior"
            stroke="#94a3b8"
            strokeWidth={2}
            strokeDasharray="4 4"
            dot={false}
            name="Período anterior"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
