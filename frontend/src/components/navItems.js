import {
  Home,
  LayoutGrid,
  FileText,
  ClipboardList,
  Package,
  BarChart2,
  Gauge,
  Cpu,
  Truck,
  MessageSquare,
  Star,
} from "lucide-react";

export const navItems = [
  { key: "inicio", label: "Inicio", icon: Home },
  { key: "catalogo", label: "Catálogo", icon: LayoutGrid },
  { key: "cotizaciones", label: "Cotizaciones", icon: FileText },
  { key: "ordenes", label: "Órdenes", icon: ClipboardList },
  { key: "pedidos", label: "Pedidos", icon: Package },
  { key: "reportes", label: "Reportes", icon: BarChart2 },
  { key: "metricas", label: "Métricas", icon: Gauge },
  { key: "machine-learning", label: "Machine Learning", icon: Cpu },
  { key: "proveedores", label: "Proveedores", icon: Truck },
  { key: "mensajes", label: "Mensajes", icon: MessageSquare, badge: 2 },
  { key: "favoritos", label: "Favoritos", icon: Star },
];
