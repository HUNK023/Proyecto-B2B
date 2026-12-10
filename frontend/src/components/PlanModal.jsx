import { createPortal } from "react-dom";
import { X, Check } from "lucide-react";
import { plans, currentPlanId } from "./planData";
import "./PlanModal.css";

export default function PlanModal({ onClose }) {
  return createPortal(
    <div className="plan-modal-overlay" onClick={onClose}>
      <div className="plan-modal" onClick={(e) => e.stopPropagation()}>
        <div className="plan-modal-header">
          <div>
            <h2 className="plan-modal-title">Planes</h2>
            <p className="plan-modal-subtitle">
              Elige el plan que mejor se ajuste a tu negocio
            </p>
          </div>
          <button className="plan-modal-close" onClick={onClose}>
            <X size={18} strokeWidth={2} />
          </button>
        </div>

        <div className="plan-modal-grid">
          {plans.map((p) => {
            const isCurrent = p.id === currentPlanId;
            return (
              <div
                key={p.id}
                className={`plan-card${p.highlight ? " is-highlight" : ""}`}
              >
                {p.highlight && (
                  <span className="plan-card-badge">Más elegido</span>
                )}
                <h3 className="plan-card-name">{p.name}</h3>
                <p className="plan-card-price">
                  {p.price}
                  <span className="plan-card-period">{p.period}</span>
                </p>
                <p className="plan-card-desc">{p.description}</p>

                <ul className="plan-card-features">
                  {p.features.map((f) => (
                    <li key={f}>
                      <Check size={14} strokeWidth={2.5} />
                      {f}
                    </li>
                  ))}
                </ul>

                <button
                  className={isCurrent ? "ghost-btn" : "primary-btn"}
                  disabled={isCurrent}
                >
                  {isCurrent ? "Plan actual" : "Cambiar a este plan"}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>,
    document.body
  );
}
