import { useState } from "react";
import { Wrench, HelpCircle, LogOut } from "lucide-react";
import { navItems } from "./navItems";
import { navItemsProveedor } from "./navItemsProveedor";
import PlanModal from "./PlanModal";
import { cerrarSesion } from "../auth/session";
import "./Sidebar.css";

export default function Sidebar({
  activeKey,
  onNavigate,
  plan = "Básico Pyme",
  role = "comprador",
}) {
  const [showPlanModal, setShowPlanModal] = useState(false);
  const items = role === "proveedor" ? navItemsProveedor : navItems;

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span className="sidebar-logo-mark">
          <Wrench size={18} strokeWidth={2.5} />
        </span>
      </div>

      <nav className="sidebar-nav">
        {items.map(({ key, label, icon: Icon, badge }) => {
          const isActive = key === activeKey;
          return (
            <button
              key={key}
              className={`sidebar-nav-item${isActive ? " is-active" : ""}`}
              onClick={() => onNavigate?.(key)}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon size={18} strokeWidth={2} />
              <span className="sidebar-nav-label">{label}</span>
              {badge ? <span className="sidebar-nav-badge">{badge}</span> : null}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-plan">
          <p className="sidebar-plan-eyebrow">Plan actual</p>
          <p className="sidebar-plan-name">{plan}</p>
          <ul className="sidebar-plan-list">
            <li>Cotizaciones ilimitadas</li>
            <li>Proveedores pymes</li>
          </ul>
          <button className="sidebar-plan-btn" onClick={() => setShowPlanModal(true)}>
            Ver plan
          </button>
        </div>

        <button className="sidebar-footer-link">
          <HelpCircle size={17} strokeWidth={2} />
          Ayuda
        </button>
        <button className="sidebar-footer-link" onClick={cerrarSesion}>
          <LogOut size={17} strokeWidth={2} />
          Cerrar sesión
        </button>
      </div>

      {showPlanModal && (
        <PlanModal onClose={() => setShowPlanModal(false)} />
      )}
    </aside>
  );
}
