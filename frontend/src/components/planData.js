export const plans = [
  {
    id: "basico",
    name: "Básico Pyme",
    price: "Gratis",
    period: "",
    description: "Ideal para empezar a cotizar con ferreterías pymes.",
    features: [
      "Cotizaciones ilimitadas",
      "Acceso a ferreterías pymes",
      "Historial de órdenes y pedidos",
      "Soporte por correo",
    ],
  },
  {
    id: "profesional",
    name: "Profesional",
    price: "$19.990",
    period: "/mes",
    description: "Para negocios que compran seguido y quieren más control.",
    features: [
      "Todo lo del plan Básico",
      "Métricas y reportes avanzados",
      "Predicciones de precio (Machine Learning)",
      "Hasta 5 usuarios de tu equipo",
      "Soporte prioritario",
    ],
    highlight: true,
  },
  {
    id: "empresa",
    name: "Empresa",
    price: "$49.990",
    period: "/mes",
    description: "Para empresas con compras recurrentes de alto volumen.",
    features: [
      "Todo lo del plan Profesional",
      "Usuarios ilimitados",
      "Gestor de cuenta dedicado",
      "Integración con tu ERP/contabilidad",
      "Facturación consolidada mensual",
    ],
  },
];

export const currentPlanId = "basico";
