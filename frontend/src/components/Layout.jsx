import Sidebar from "./Sidebar";
import Header from "./Header";
import "./Layout.css";

export default function Layout({
  activeKey,
  onNavigate,
  role,
  onRoleChange,
  children,
}) {
  return (
    <div className="app-shell">
      <Sidebar activeKey={activeKey} onNavigate={onNavigate} role={role} />
      <div className="app-main">
        <Header role={role} onRoleChange={onRoleChange} />
        <main className="app-content">{children}</main>
      </div>
    </div>
  );
}
