import { createPortal } from "react-dom";
import { X, Check } from "lucide-react";
import { roles } from "./roleData";
import { usuario } from "../auth/session";
import "./RoleSwitcherModal.css";

export default function RoleSwitcherModal({ currentRole, onSelect, onClose }) {
  return createPortal(
    <div className="plan-modal-overlay" onClick={onClose}>
      <div className="role-modal" onClick={(e) => e.stopPropagation()}>
        <div className="plan-modal-header">
          <div>
            <h2 className="plan-modal-title">Cambiar vista</h2>
            <p className="plan-modal-subtitle">
              Elige cómo quieres usar Abantra ahora
            </p>
          </div>
          <button className="plan-modal-close" onClick={onClose}>
            <X size={18} strokeWidth={2} />
          </button>
        </div>

        <div className="role-options">
          {roles.filter((r) => usuario.disponibles.includes(r.id)).map((r) => {
            const Icon = r.icon;
            const isCurrent = r.id === currentRole;
            return (
              <button
                key={r.id}
                className={`role-option${isCurrent ? " is-active" : ""}`}
                onClick={() => {
                  onSelect(r.id);
                  onClose();
                }}
              >
                <span className="role-option-icon">
                  <Icon size={20} strokeWidth={2} />
                </span>
                <span className="role-option-body">
                  <span className="role-option-name">{r.label}</span>
                  <span className="role-option-desc">{r.description}</span>
                </span>
                {isCurrent && (
                  <span className="role-option-check">
                    <Check size={16} strokeWidth={3} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>,
    document.body
  );
}
