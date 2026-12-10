// trend: "Bajando" | "Estable" | "Subiendo"
export const pricePredictions = [
  {
    id: "taladro",
    name: "Taladro Percutor 700W",
    trend: "Bajando",
    trendPct: "-8%",
    confidence: 82,
    predictedPrice: 30200,
    currentPrice: 32990,
  },
  {
    id: "esmeril",
    name: 'Esmeril Angular 4 1/2" 750W',
    trend: "Estable",
    trendPct: "0%",
    confidence: 74,
    predictedPrice: 26500,
    currentPrice: 26500,
  },
  {
    id: "tornillo",
    name: 'Tornillo Madera 6 x 1 1/4" (100 un.)',
    trend: "Subiendo",
    trendPct: "+5%",
    confidence: 65,
    predictedPrice: 3360,
    currentPrice: 3200,
  },
  {
    id: "cemento",
    name: "Cemento 25 kg uso general",
    trend: "Bajando",
    trendPct: "-3%",
    confidence: 71,
    predictedPrice: 3830,
    currentPrice: 3950,
  },
];

export const purchasePatterns = [
  {
    id: "dia",
    icon: "cart",
    title: "Sueles comprar los lunes",
    description: "El 68% de tus compras se realizan este día.",
    suggestion: "Sugerencia: cotiza con anticipación los viernes.",
  },
  {
    id: "marca",
    icon: "box",
    title: "Preferencia por primera marca",
    description: "El 74% de tus compras son de primeras opciones.",
    suggestion: "Sugerencia: mantén tus proveedores favoritos en observación.",
  },
  {
    id: "ahorro",
    icon: "coin",
    title: "Ahorro potencial",
    description: "Podrías ahorrar hasta un 12% comparando más proveedores.",
    suggestion: "Sugerencia: consulta al menos 3 proveedores por cotización.",
  },
];
