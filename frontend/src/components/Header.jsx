import { useState } from "react";
import { Menu, Search, Bell, Store, ChevronDown } from "lucide-react";
import { roles } from "./roleData";
import RoleSwitcherModal from "./RoleSwitcherModal";
import { SESSION } from "../data/seed";
import "./Header.css";

export default function Header({
  userName,
  role = "comprador",
  onRoleChange,
  notificationCount = 3,
}) {
  const [showRoleModal, setShowRoleModal] = useState(false);
  userName = userName ?? SESSION[role]?.nombre ?? "Usuario";
  const roleLabel = roles.find((r) => r.id === role)?.label ?? "Comprador";

  return (
    <header className="app-header">
      <button className="header-menu-btn" aria-label="Abrir menú">
        <Menu size={20} strokeWidth={2} />
      </button>

      <div className="header-search">
        <Search size={17} strokeWidth={2} />
        <input
          type="text"
          placeholder="Buscar productos, marcas o categorías..."
        />
      </div>

      <div className="header-actions">
        <button className="header-icon-btn" aria-label="Notificaciones">
          <Bell size={18} strokeWidth={2} />
          {notificationCount > 0 && (
            <span className="header-icon-badge">{notificationCount}</span>
          )}
        </button>

        <button className="header-icon-btn" aria-label="Tienda">
          <Store size={18} strokeWidth={2} />
        </button>

        <button
          className="header-profile"
          onClick={() => setShowRoleModal(true)}
        >
          <span className="header-avatar">
            {userName
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)}
          </span>
          <span className="header-profile-text">
            <span className="header-profile-name">{userName}</span>
            <span className="header-profile-role">{roleLabel}</span>
          </span>
          <ChevronDown size={16} strokeWidth={2} />
        </button>
      </div>

      {showRoleModal && (
        <RoleSwitcherModal
          currentRole={role}
          onSelect={onRoleChange}
          onClose={() => setShowRoleModal(false)}
        />
      )}
    </header>
  );
}
