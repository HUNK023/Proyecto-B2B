import { ClipboardList, CircleDollarSign, ShoppingCart, Users } from "lucide-react";
import "./StatCard.css";

const icons = {
  clipboard: ClipboardList,
  coin: CircleDollarSign,
  cart: ShoppingCart,
  users: Users,
};

export default function StatCard({ label, value, delta, icon }) {
  const Icon = icons[icon] ?? ClipboardList;
  const isPositive = delta.startsWith("+");

  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <span className="stat-card-label">{label}</span>
        <span className="stat-card-icon">
          <Icon size={16} strokeWidth={2} />
        </span>
      </div>
      <p className="stat-card-value">{value}</p>
      <p className={`stat-card-delta ${isPositive ? "is-up" : "is-down"}`}>
        {delta} vs. período anterior
      </p>
    </div>
  );
}
