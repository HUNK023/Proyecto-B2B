import { usuario } from "./auth/session";
import { vista } from "./lib/analytics";
import { useState } from "react";
import Layout from "./components/Layout";
import InicioPage from "./pages/Inicio/InicioPage";
import CatalogoPage from "./pages/Catalogo/CatalogoPage";
import MetricasPage from "./pages/Metricas/MetricasPage";
import CotizacionesPage from "./pages/Cotizaciones/CotizacionesPage";
import OrdenesPage from "./pages/Ordenes/OrdenesPage";
import PedidosPage from "./pages/Pedidos/PedidosPage";
import ReportesPage from "./pages/Reportes/ReportesPage";
import MachineLearningPage from "./pages/MachineLearning/MachineLearningPage";
import ProveedoresPage from "./pages/Proveedores/ProveedoresPage";
import MensajesPage from "./pages/Mensajes/MensajesPage";
import FavoritosPage from "./pages/Favoritos/FavoritosPage";
import InicioProveedorPage from "./pages/Proveedor/InicioProveedor/InicioProveedorPage";
import MisProductosPage from "./pages/Proveedor/MisProductos/MisProductosPage";
import CotizacionesRecibidasPage from "./pages/Proveedor/CotizacionesRecibidas/CotizacionesRecibidasPage";
import VentasPage from "./pages/Proveedor/Ventas/VentasPage";
import PerfilEmpresaPage from "./pages/Proveedor/PerfilEmpresa/PerfilEmpresaPage";
import "./theme.css";

const compradorPages = {
  inicio: InicioPage,
  catalogo: CatalogoPage,
  metricas: MetricasPage,
  cotizaciones: CotizacionesPage,
  ordenes: OrdenesPage,
  pedidos: PedidosPage,
  reportes: ReportesPage,
  "machine-learning": MachineLearningPage,
  proveedores: ProveedoresPage,
  mensajes: MensajesPage,
  favoritos: FavoritosPage,
};

const proveedorPages = {
  "inicio-proveedor": InicioProveedorPage,
  "mis-productos": MisProductosPage,
  "cotizaciones-recibidas": CotizacionesRecibidasPage,
  ventas: VentasPage,
  "mensajes-proveedor": MensajesPage,
  "perfil-empresa": PerfilEmpresaPage,
};

const defaultKeyByRole = {
  comprador: "inicio",
  proveedor: "inicio-proveedor",
};

export default function App() {
  const [role, setRole] = useState(usuario.rolInicial);
  const [activeKey, setActiveKey] = useState(defaultKeyByRole[usuario.rolInicial]);
  const [navParams, setNavParams] = useState(null); // datos al saltar entre pantallas (ej. abrir una conversación)

  const navigate = (key, params = null) => {
    vista(key);
    setActiveKey(key);
    setNavParams(params);
  };

  const pages = role === "proveedor" ? proveedorPages : compradorPages;
  const ActivePage = pages[activeKey];

  const handleRoleChange = (newRole) => {
    setRole(newRole);
    navigate(defaultKeyByRole[newRole]);
  };

  return (
    <Layout
      activeKey={activeKey}
      onNavigate={navigate}
      role={role}
      onRoleChange={handleRoleChange}
    >
      {ActivePage ? (
        <ActivePage role={role} onNavigate={navigate} params={navParams} />
      ) : (
        <>
          <h1 style={{ margin: "0 0 4px" }}>Sección: {activeKey}</h1>
          <p style={{ color: "var(--text-secondary)", margin: 0 }}>
            Esta pantalla todavía no está construida.
          </p>
        </>
      )}
    </Layout>
  );
}
