import {
  Home,
  Package,
  FileText,
  ShoppingCart,
  MessageSquare,
  Building2,
} from "lucide-react";

export const navItemsProveedor = [
  { key: "inicio-proveedor", label: "Inicio", icon: Home },
  { key: "mis-productos", label: "Mis productos", icon: Package },
  { key: "cotizaciones-recibidas", label: "Cotizaciones recibidas", icon: FileText, badge: 3 },
  { key: "ventas", label: "Ventas", icon: ShoppingCart },
  { key: "mensajes-proveedor", label: "Mensajes", icon: MessageSquare, badge: 2 },
  { key: "perfil-empresa", label: "Perfil de empresa", icon: Building2 },
];
