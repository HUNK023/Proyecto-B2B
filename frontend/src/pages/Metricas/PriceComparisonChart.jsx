import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { priceComparison } from "./mockData";

export default function PriceComparisonChart() {
  return (
    <div className="chart-card">
      <h3 className="chart-card-title">Comparación de precios promedio</h3>
      <p className="chart-card-subtitle">Últimos 30 días</p>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={priceComparison} margin={{ left: -10 }}>
          <CartesianGrid stroke="#eef0f3" vertical={false} />
          <XAxis
            dataKey="product"
            tick={{ fontSize: 11, fill: "#6b7280" }}
            axisLine={false}
            tickLine={false}
            interval={0}
            tickFormatter={(v) => (v.length > 16 ? v.slice(0, 16) + "…" : v)}
          />
          <YAxis
            tick={{ fontSize: 12, fill: "#6b7280" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `$${v / 1000}k`}
          />
          <Tooltip formatter={(v) => `$${v.toLocaleString("es-CL")}`} />
          <Legend
            wrapperStyle={{ fontSize: 12 }}
            formatter={(value) =>
              ({
                mejor: "Precio más bajo",
                ultimo: "Tu último precio",
                mercado: "Precio promedio del mercado",
              })[value] ?? value
            }
          />
          <Bar dataKey="mejor" fill="#16a34a" radius={[3, 3, 0, 0]} />
          <Bar dataKey="ultimo" fill="#f97316" radius={[3, 3, 0, 0]} />
          <Bar dataKey="mercado" fill="#cbd5e1" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
