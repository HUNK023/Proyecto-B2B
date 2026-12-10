/*
 * ESQUEMA DE DATOS SIMULADOS DE ABANTRA (v2)
 * Cada "tabla" es un arreglo de objetos con campos fijos; las relaciones se hacen por id.
 * Cuando exista una base de datos real (ej. Supabase), cada tabla pasa a ser una tabla SQL
 * con estos mismos campos y solo cambia el interior de /services.
 *
 * categorias             id, nombre
 * catalogo               id(sku), nombre, categoria_id, unidad, tendencia, creado_en
 *                        -> "qué es" el producto; sirve para comparar ferreterías
 * productos              id, sku, proveedor_id, precio, stock, activo, creado_en
 *                        -> la oferta de UNA ferretería para un sku (precio unitario)
 * proveedores            id, nombre, comuna, region, categoria, rut, verificado, cumplimiento,
 *                        respuesta_min, calificacion, resenas, entrega, descripcion, lat, lng, contacto{}
 * compradores            id, nombre, empresa, contacto{}
 * favoritos              id, comprador_id, tipo(producto|proveedor), ref_id
 * cotizaciones           id, comprador_id, proveedor_id, items_solicitados[], entrega{}, estado, creado_en
 * versiones_cotizacion   id, cotizacion_id, version, items[], total, estado, creado_en   (inmutables)
 * ordenes                id, cotizacion_id, comprador_id, proveedor_id, items[], total, estado, creado_en
 *                        estado: pendiente | preparando | en_camino | entregada | cancelada
 * conversaciones         id, tipo(consulta|pedido), visibilidad, comprador_id, proveedor_id,
 *                        referencia{tipo,id,etiqueta}, cotizacion_id, orden_id, creado_en
 * mensajes               id, conversacion_id, autor_rol, tipo(texto|oferta|sistema), texto,
 *                        version_id, leido{comprador,proveedor}, creado_en
 * registro_auditoria     id, conversacion_id|null, proveedor_id|null, actor_rol, accion, detalle, creado_en
 *                        (solo se agrega, nunca se edita)
 */

export const SESSION = {
  comprador: { id: "c-juan", nombre: "Juan Pérez" },
  proveedor: { id: "p-san-pedro", nombre: "Ferretería San Pedro" },
};

const MIN = 60 * 1000;
const DAY = 24 * 60;
const ago = (minutes) => new Date(Date.now() - minutes * MIN).toISOString();
const total = (items) => items.reduce((s, i) => s + i.cantidad * i.precio_unitario, 0);
export const idOferta = (sku, proveedor_id) => `pr-${sku}-${proveedor_id.replace(/^p-/, "")}`;

export function buildSeed() {
  const categorias = [
    { id: "electricas", nombre: "Herramientas eléctricas" },
    { id: "manuales", nombre: "Herramientas manuales" },
    { id: "materiales", nombre: "Materiales de construcción" },
    { id: "fijaciones", nombre: "Fijaciones y anclajes" },
    { id: "pinturas", nombre: "Pinturas y recubrimientos" },
    { id: "electricidad", nombre: "Electricidad e iluminación" },
    { id: "plomeria", nombre: "Gasfitería y plomería" },
    { id: "seguridad", nombre: "Seguridad y protección" },
  ];

  const proveedores = [
    { id: "p-san-pedro", nombre: "Ferretería San Pedro", comuna: "Santiago Centro", categoria: "Herramientas", rut: "76.412.883-5", verificado: true, cumplimiento: 96, respuesta_min: 12, calificacion: 4.6, resenas: 18, entrega: "Entrega 24-48 hrs", lat: -33.4372, lng: -70.6506, descripcion: "Ferretería familiar con más de 15 años vendiendo herramientas y materiales de construcción a pymes de la zona.", contacto: { telefono: "+56 9 5555 0101", email: "ventas@sanpedro.example" } },
    { id: "p-los-andes", nombre: "Ferretería Los Andes", comuna: "Estación Central", categoria: "Herramientas", rut: "77.120.456-1", verificado: true, cumplimiento: 92, respuesta_min: 25, calificacion: 4.7, resenas: 9, entrega: "Entrega 24 hrs", lat: -33.4419, lng: -70.6903, descripcion: "Especialistas en fijaciones y herramientas para maestros y contratistas.", contacto: { telefono: "+56 9 5555 0102", email: "contacto@losandes.example" } },
    { id: "p-el-constructor", nombre: "Ferretería El Constructor", comuna: "San Joaquín", categoria: "Materiales", rut: "76.998.301-K", verificado: false, cumplimiento: 84, respuesta_min: 48, calificacion: 4.5, resenas: 12, entrega: "Entrega 24-48 hrs", lat: -33.4569, lng: -70.6483, descripcion: "Materiales de construcción y herramientas para obra gruesa.", contacto: { telefono: "+56 9 5555 0103", email: "hola@elconstructor.example" } },
    { id: "p-del-valle", nombre: "Ferretería del Valle", comuna: "San Miguel", categoria: "Materiales", rut: "78.554.210-3", verificado: true, cumplimiento: 98, respuesta_min: 9, calificacion: 4.4, resenas: 7, entrega: "Entrega 24-48 hrs", lat: -33.4612, lng: -70.6721, descripcion: "Todo para terminaciones: pinturas, materiales y herramientas.", contacto: { telefono: "+56 9 5555 0104", email: "ventas@delvalle.example" } },
    { id: "p-electro-sur", nombre: "Electro Sur", comuna: "Santiago Centro", categoria: "Electricidad", rut: "76.301.552-8", verificado: true, cumplimiento: 90, respuesta_min: 30, calificacion: 4.3, resenas: 11, entrega: "Entrega 24-48 hrs", lat: -33.452, lng: -70.6602, descripcion: "Material eléctrico e iluminación para instaladores.", contacto: { telefono: "+56 9 5555 0105", email: "ventas@electrosur.example" } },
    { id: "p-color-hogar", nombre: "Color Hogar Pinturas", comuna: "Cerrillos", categoria: "Pinturas", rut: "77.640.118-2", verificado: false, cumplimiento: 88, respuesta_min: 60, calificacion: 4.5, resenas: 6, entrega: "Entrega 48-72 hrs", lat: -33.4905, lng: -70.7158, descripcion: "Pinturas, barnices y accesorios para pintores profesionales.", contacto: { telefono: "+56 9 5555 0106", email: "hola@colorhogar.example" } },
    { id: "p-maipu-norte", nombre: "Ferretería Maipú Norte", comuna: "Maipú", categoria: "Herramientas", rut: "76.730.214-4", verificado: true, cumplimiento: 94, respuesta_min: 18, calificacion: 4.6, resenas: 21, entrega: "Entrega 24 hrs", lat: -33.5107, lng: -70.7576, descripcion: "Surtido amplio de herramientas, fijaciones y electricidad para maestros y contratistas del sector poniente.", contacto: { telefono: "+56 9 5555 0107", email: "ventas@maipunorte.example" } },
    { id: "p-la-florida", nombre: "Materiales La Florida", comuna: "La Florida", categoria: "Materiales", rut: "77.215.809-6", verificado: true, cumplimiento: 91, respuesta_min: 35, calificacion: 4.4, resenas: 14, entrega: "Entrega 24-48 hrs", lat: -33.5227, lng: -70.5987, descripcion: "Materiales de construcción, pinturas y gasfitería con despacho a obra.", contacto: { telefono: "+56 9 5555 0108", email: "contacto@laflorida.example" } },
    { id: "p-gasfiteria-central", nombre: "Gasfitería Central", comuna: "Independencia", categoria: "Gasfitería", rut: "76.088.431-0", verificado: true, cumplimiento: 95, respuesta_min: 15, calificacion: 4.7, resenas: 16, entrega: "Entrega 24 hrs", lat: -33.4172, lng: -70.6554, descripcion: "Especialistas en gasfitería y plomería: tuberías, grifería y accesorios.", contacto: { telefono: "+56 9 5555 0109", email: "ventas@gasfiteriacentral.example" } },
    { id: "p-epp-total", nombre: "EPP Total Seguridad", comuna: "Quilicura", categoria: "Seguridad", rut: "77.402.117-9", verificado: true, cumplimiento: 97, respuesta_min: 20, calificacion: 4.5, resenas: 10, entrega: "Entrega 24-48 hrs", lat: -33.3646, lng: -70.7352, descripcion: "Elementos de protección personal y ropa de trabajo para obras y talleres.", contacto: { telefono: "+56 9 5555 0110", email: "ventas@epptotal.example" } },
    { id: "p-aceros-pudahuel", nombre: "Aceros y Maderas Pudahuel", comuna: "Pudahuel", categoria: "Materiales", rut: "76.559.620-2", verificado: false, cumplimiento: 86, respuesta_min: 55, calificacion: 4.2, resenas: 8, entrega: "Entrega 48-72 hrs", lat: -33.4414, lng: -70.7646, descripcion: "Fierro, maderas y materiales para obra gruesa, con despacho en camión.", contacto: { telefono: "+56 9 5555 0111", email: "hola@acerospudahuel.example" } },
    { id: "p-nunoa-tools", nombre: "Ñuñoa Tools", comuna: "Ñuñoa", categoria: "Herramientas", rut: "77.014.358-1", verificado: true, cumplimiento: 93, respuesta_min: 22, calificacion: 4.8, resenas: 25, entrega: "Entrega 24 hrs", lat: -33.4569, lng: -70.5976, descripcion: "Herramientas eléctricas y manuales de marcas reconocidas, con garantía y servicio técnico.", contacto: { telefono: "+56 9 5555 0112", email: "ventas@nunoatools.example" } },
  ];

  const compradores = [
    { id: "c-juan", nombre: "Juan Pérez", empresa: "Constructora Pérez", contacto: { telefono: "+56 9 4444 0201", email: "juan@constructoraperez.example" } },
    { id: "c-rivas", nombre: "Pedro Rivas", empresa: "Constructora Rivas", contacto: { telefono: "+56 9 4444 0202", email: "pedro@rivas.example" } },
    { id: "c-soto", nombre: "María Soto", empresa: "Maestra independiente", contacto: { telefono: "+56 9 4444 0203", email: "maria.soto@example.com" } },
    { id: "c-norte", nombre: "Inmobiliaria Norte", empresa: "Inmobiliaria Norte SpA", contacto: { telefono: "+56 9 4444 0204", email: "compras@norte.example" } },
    { id: "c-ortiz", nombre: "Camila Ortiz", empresa: "Remodelaciones Ortiz", contacto: { telefono: "+56 9 4444 0205", email: "camila@ortiz.example" } },
    { id: "c-vega", nombre: "Luis Vega", empresa: "Vega y Hermanos Ltda.", contacto: { telefono: "+56 9 4444 0206", email: "luis@vega.example" } },
    { id: "c-mora", nombre: "Constructora Mora", empresa: "Constructora Mora SpA", contacto: { telefono: "+56 9 4444 0207", email: "obras@mora.example" } },
    { id: "c-lagos", nombre: "Andrea Lagos", empresa: "Taller Lagos", contacto: { telefono: "+56 9 4444 0208", email: "andrea@tallerlagos.example" } },
  ];

  // sku -> datos base + precio por proveedor (precio unitario)
  const base = [
    { id: "taladro", nombre: "Taladro Percutor 700W", categoria_id: "electricas", unidad: "Unidad", tendencia: 18, precios: { "p-san-pedro": [32990, 14], "p-el-constructor": [33900, 9], "p-los-andes": [31990, 6], "p-del-valle": [33500, 4] } },
    { id: "esmeril", nombre: 'Esmeril Angular 4 1/2" 750W', categoria_id: "electricas", unidad: "Unidad", tendencia: 12, precios: { "p-san-pedro": [26500, 8], "p-el-constructor": [27900, 12], "p-los-andes": [25900, 5], "p-del-valle": [27200, 7] } },
    { id: "tornillo", nombre: 'Tornillo Madera 6 x 1 1/4" (100 un.)', categoria_id: "fijaciones", unidad: "Caja", tendencia: 5, precios: { "p-san-pedro": [3200, 42], "p-el-constructor": [3500, 60], "p-los-andes": [2900, 240], "p-del-valle": [3400, 30] } },
    { id: "cemento", nombre: "Cemento 25 kg uso general", categoria_id: "materiales", unidad: "Saco", tendencia: 3, precios: { "p-san-pedro": [3950, 0, false], "p-los-andes": [3680, 150], "p-del-valle": [3900, 320] } },
    { id: "pintura", nombre: "Pintura Látex Interior 1 galón", categoria_id: "pinturas", unidad: "Galón", tendencia: 9, precios: { "p-color-hogar": [14990, 40], "p-del-valle": [15990, 60] } },
    { id: "cable", nombre: "Rollo Cable Eléctrico 10m", categoria_id: "electricidad", unidad: "Rollo", tendencia: 7, precios: { "p-electro-sur": [8500, 35], "p-los-andes": [9200, 20] } },
  ];


  // ---- Catálogo ampliado: precios y stock reproducibles (generador con semilla fija) ----
  let semilla = 20261204;
  const azar = () => { semilla = (semilla * 1664525 + 1013904223) % 4294967296; return semilla / 4294967296; };
  const PROV_POR_CAT = {
    electricas: ["p-nunoa-tools", "p-san-pedro", "p-maipu-norte", "p-los-andes", "p-el-constructor", "p-del-valle"],
    manuales: ["p-nunoa-tools", "p-san-pedro", "p-maipu-norte", "p-los-andes", "p-el-constructor"],
    materiales: ["p-la-florida", "p-aceros-pudahuel", "p-el-constructor", "p-del-valle", "p-los-andes", "p-san-pedro"],
    fijaciones: ["p-maipu-norte", "p-los-andes", "p-san-pedro", "p-nunoa-tools", "p-el-constructor"],
    pinturas: ["p-color-hogar", "p-la-florida", "p-del-valle", "p-maipu-norte"],
    electricidad: ["p-electro-sur", "p-maipu-norte", "p-los-andes", "p-nunoa-tools"],
    plomeria: ["p-gasfiteria-central", "p-la-florida", "p-del-valle", "p-maipu-norte", "p-el-constructor"],
    seguridad: ["p-epp-total", "p-maipu-norte", "p-san-pedro", "p-los-andes"],
  };
  // [id, nombre, categoría, unidad, tendencia %, precio de referencia, stock típico]
  const NUEVOS = [
    ["sierra", 'Sierra Circular 7 1/4" 1500W', "electricas", "Unidad", 14, 54990, 8],
    ["rotomartillo", "Rotomartillo SDS Plus 800W", "electricas", "Unidad", 21, 79990, 6],
    ["atornillador", "Atornillador Inalámbrico 18V (2 baterías)", "electricas", "Unidad", 17, 62990, 10],
    ["lijadora", "Lijadora Orbital 240W", "electricas", "Unidad", 6, 34990, 9],
    ["caladora", "Caladora 600W", "electricas", "Unidad", 8, 38990, 7],
    ["compresor", "Compresor de Aire 24 L", "electricas", "Unidad", 11, 119990, 4],
    ["martillo", "Martillo Carpintero 16 oz", "manuales", "Unidad", 2, 6990, 40],
    ["alicate", 'Alicate Universal 8"', "manuales", "Unidad", 3, 5490, 55],
    ["llave-ajustable", 'Llave Ajustable 10"', "manuales", "Unidad", 4, 7290, 35],
    ["destornilladores", "Set Destornilladores 12 piezas", "manuales", "Set", 5, 9990, 30],
    ["huincha", "Huincha de Medir 5 m", "manuales", "Unidad", 1, 3290, 90],
    ["nivel", "Nivel de Aluminio 60 cm", "manuales", "Unidad", 3, 8990, 25],
    ["serrucho", 'Serrucho Costilla 14"', "manuales", "Unidad", 2, 6490, 28],
    ["set-llaves", "Set Llaves Combinadas 12 piezas", "manuales", "Set", 7, 21990, 14],
    ["arena", "Arena Lavada (saco 25 kg)", "materiales", "Saco", 4, 2490, 400],
    ["ladrillo", "Ladrillo Princesa (unidad)", "materiales", "Unidad", 6, 640, 6000],
    ["fierro", "Fierro Estriado 8 mm x 6 m", "materiales", "Barra", 9, 4290, 300],
    ["yeso-carton", "Plancha Yeso-Cartón 10 mm 1,2 x 2,4 m", "materiales", "Plancha", 5, 6990, 120],
    ["osb", "Plancha OSB 11 mm 1,22 x 2,44 m", "materiales", "Plancha", 8, 17990, 80],
    ["cal", "Cal Hidratada 25 kg", "materiales", "Saco", 2, 3990, 180],
    ["malla", "Malla Acma C-92 2,6 x 5 m", "materiales", "Unidad", 10, 28990, 40],
    ["pino", "Pino Bruto 2x3 x 3,2 m", "materiales", "Pieza", 12, 3490, 500],
    ["clavo", 'Clavo Corriente 3" (1 kg)', "fijaciones", "Kg", 2, 2290, 150],
    ["anclaje", 'Perno de Anclaje 3/8 x 3" (10 un.)', "fijaciones", "Caja", 6, 3990, 90],
    ["tarugo", "Tarugo Plástico 8 mm (100 un.)", "fijaciones", "Caja", 1, 2490, 200],
    ["tornillo-yeso", 'Tornillo Yeso-Cartón 6 x 1" (500 un.)', "fijaciones", "Caja", 4, 5990, 70],
    ["remache", "Remaches Pop 4 x 12 (100 un.)", "fijaciones", "Caja", 3, 2790, 110],
    ["esmalte", "Esmalte al Agua Blanco 1 galón", "pinturas", "Galón", 7, 17990, 45],
    ["barniz", "Barniz Marino 1 galón", "pinturas", "Galón", 5, 21990, 30],
    ["rodillo", "Rodillo Lana 23 cm + Bandeja", "pinturas", "Set", 2, 4990, 60],
    ["brocha", 'Brocha 3"', "pinturas", "Unidad", 1, 2490, 120],
    ["aguarras", "Diluyente Aguarrás 1 L", "pinturas", "Litro", 3, 3990, 80],
    ["sellador", "Sellador Acrílico Blanco 280 ml", "pinturas", "Unidad", 4, 2990, 150],
    ["ampolleta", "Ampolleta LED 9W (pack 4)", "electricidad", "Pack", 6, 5490, 100],
    ["enchufe", "Enchufe Doble 10A", "electricidad", "Unidad", 2, 2490, 140],
    ["alargador", "Alargador 5 m 3 tomas", "electricidad", "Unidad", 5, 6990, 60],
    ["automatico", "Automático 25A Monofásico", "electricidad", "Unidad", 3, 4590, 75],
    ["cinta-aislante", "Cinta Aislante 18 m (pack 5)", "electricidad", "Pack", 1, 3990, 130],
    ["foco-led", "Foco LED Exterior 30W", "electricidad", "Unidad", 9, 12990, 38],
    ["tubo-pvc", "Tubo PVC Sanitario 110 mm x 3 m", "plomeria", "Unidad", 6, 8990, 90],
    ["llave-lavamanos", "Llave Monomando Lavamanos", "plomeria", "Unidad", 8, 19990, 22],
    ["sifon", "Sifón Lavamanos Cromado", "plomeria", "Unidad", 2, 4990, 50],
    ["teflon", "Cinta Teflón 12 mm (pack 10)", "plomeria", "Pack", 1, 2490, 160],
    ["flexible", "Flexible Malla 1/2 x 40 cm", "plomeria", "Unidad", 3, 3290, 100],
    ["casco", "Casco de Seguridad Amarillo", "seguridad", "Unidad", 4, 4990, 80],
    ["guantes", "Guantes de Cabritilla (par)", "seguridad", "Par", 3, 3990, 120],
    ["lentes", "Lentes de Seguridad Claros", "seguridad", "Unidad", 2, 2490, 150],
    ["zapatos", "Zapatos de Seguridad Punta de Acero", "seguridad", "Par", 6, 29990, 25],
    ["mascarilla", "Mascarilla Respirador P2 (caja 20)", "seguridad", "Caja", 12, 12990, 40],
    ["chaleco", "Chaleco Reflectante", "seguridad", "Unidad", 1, 3990, 90],
  ];
  // Ofertas que el historial de pedidos usa: siempre existen y con stock
  const REQUERIDAS = {
    martillo: ["p-maipu-norte"], alicate: ["p-maipu-norte"], huincha: ["p-maipu-norte"], arena: ["p-la-florida"], cal: ["p-la-florida"],
    fierro: ["p-aceros-pudahuel"], malla: ["p-aceros-pudahuel"], atornillador: ["p-nunoa-tools"], lijadora: ["p-nunoa-tools"],
    casco: ["p-epp-total"], chaleco: ["p-epp-total"], guantes: ["p-epp-total"], anclaje: ["p-maipu-norte"], tarugo: ["p-maipu-norte"],
    "tubo-pvc": ["p-gasfiteria-central"], teflon: ["p-gasfiteria-central"], sifon: ["p-gasfiteria-central"], osb: ["p-la-florida"],
    "yeso-carton": ["p-la-florida"], rotomartillo: ["p-san-pedro", "p-nunoa-tools"], esmalte: ["p-color-hogar"], sierra: ["p-nunoa-tools"],
    caladora: ["p-nunoa-tools"], ampolleta: ["p-electro-sur"], automatico: ["p-electro-sur"], "llave-lavamanos": ["p-gasfiteria-central"],
    destornilladores: ["p-maipu-norte"], nivel: ["p-maipu-norte"],
  };
  for (const [id, nombre, categoria_id, unidad, tendencia, ref, stockTipico] of NUEVOS) {
    const candidatos = PROV_POR_CAT[categoria_id];
    const cuantos = 3 + Math.floor(azar() * 3); // entre 3 y 5 ferreterías
    const forzados = REQUERIDAS[id] ?? [];
    const resto = [...candidatos].filter((c) => !forzados.includes(c)).sort(() => azar() - 0.5);
    const elegidos = [...forzados, ...resto].slice(0, Math.max(cuantos, forzados.length));
    const precios = {};
    for (const pid of elegidos) {
      const factor = 0.93 + azar() * 0.15;
      const precio = ref >= 1000 ? Math.round((ref * factor) / 100) * 100 - 10 : Math.round(ref * factor);
      const sinStock = azar() < 0.07 && !forzados.includes(pid);
      const stock = sinStock ? 0 : Math.max(1, Math.round(stockTipico * (0.3 + azar() * 1.4)));
      precios[pid] = stock === 0 ? [precio, 0, false] : [precio, stock];
    }
    base.push({ id, nombre, categoria_id, unidad, tendencia, precios });
  }

  const catalogo = base.map(({ precios, ...b }) => ({ ...b, creado_en: ago(60 * DAY) }));
  const productos = base.flatMap((b) =>
    Object.entries(b.precios).map(([proveedor_id, [precio, stock, activo = true]]) => ({
      id: idOferta(b.id, proveedor_id), sku: b.id, proveedor_id, precio, stock, activo, creado_en: ago(60 * DAY),
    }))
  );

  const nombreSku = (sku) => base.find((b) => b.id === sku).nombre;
  // línea de oferta/orden: [sku, proveedor_id, cantidad, precio_unitario]
  const linea = (sku, proveedor_id, cantidad, precio_unitario) => ({ producto_id: idOferta(sku, proveedor_id), nombre: nombreSku(sku), cantidad, precio_unitario });
  const solicitada = (sku, proveedor_id, cantidad) => ({ producto_id: idOferta(sku, proveedor_id), nombre: nombreSku(sku), cantidad });

  const entregaDemo = { direccion: "Av. Los Pajaritos 1234", comuna: "Maipú", fecha: "2026-11-10", notas: "" };

  // Pedidos ya cerrados/en curso: cada uno trae su cotización aceptada, su versión y su orden.
  const cotizaciones = [];
  const versiones_cotizacion = [];
  const ordenes = [];
  const pedido = ({ ord, cot, comprador_id, proveedor_id, items, estado, minutos, versiones }) => {
    cotizaciones.push({ id: cot, comprador_id, proveedor_id, items_solicitados: items.map((i) => ({ producto_id: i.producto_id, nombre: i.nombre, cantidad: i.cantidad })), entrega: entregaDemo, estado: "aceptada", creado_en: ago(minutos + 120) });
    (versiones ?? [items]).forEach((its, k, arr) => {
      const ultima = k === arr.length - 1;
      versiones_cotizacion.push({ id: `v-${cot.slice(4)}-${k + 1}`, cotizacion_id: cot, version: k + 1, items: its, total: total(its), estado: ultima ? "aceptada" : "reemplazada", creado_en: ago(minutos + 60 - k * 10) });
    });
    ordenes.push({ id: ord, cotizacion_id: cot, comprador_id, proveedor_id, items, total: total(items), estado, creado_en: ago(minutos) });
  };

  pedido({ ord: "ORD-0009", cot: "COT-0028", comprador_id: "c-juan", proveedor_id: "p-del-valle", items: [linea("pintura", "p-del-valle", 12, 15990)], estado: "entregada", minutos: 14 * DAY });
  pedido({ ord: "ORD-0012", cot: "COT-0035", comprador_id: "c-rivas", proveedor_id: "p-san-pedro", items: [linea("esmeril", "p-san-pedro", 2, 26500)], estado: "entregada", minutos: 20 * DAY });
  pedido({ ord: "ORD-0013", cot: "COT-0036", comprador_id: "c-soto", proveedor_id: "p-san-pedro", items: [linea("taladro", "p-san-pedro", 1, 32990)], estado: "preparando", minutos: 1 * DAY });
  pedido({ ord: "ORD-0014", cot: "COT-0037", comprador_id: "c-juan", proveedor_id: "p-san-pedro", items: [linea("taladro", "p-san-pedro", 1, 32990)], estado: "cancelada", minutos: 25 * DAY });
  pedido({ ord: "ORD-0015", cot: "COT-0038", comprador_id: "c-juan", proveedor_id: "p-del-valle", items: [linea("cemento", "p-del-valle", 10, 3900)], estado: "entregada", minutos: 10 * DAY });
  pedido({
    ord: "ORD-0016", cot: "COT-0042", comprador_id: "c-juan", proveedor_id: "p-san-pedro", estado: "en_camino", minutos: 2 * DAY,
    items: [linea("taladro", "p-san-pedro", 2, 32990), linea("esmeril", "p-san-pedro", 1, 26500)],
    versiones: [[linea("taladro", "p-san-pedro", 2, 33990), linea("esmeril", "p-san-pedro", 1, 27490)], [linea("taladro", "p-san-pedro", 2, 32990), linea("esmeril", "p-san-pedro", 1, 26500)]],
  });
  pedido({ ord: "ORD-0017", cot: "COT-0039", comprador_id: "c-juan", proveedor_id: "p-los-andes", items: [linea("tornillo", "p-los-andes", 2, 2900), linea("cemento", "p-los-andes", 10, 3680)], estado: "en_camino", minutos: 1 * DAY });
  pedido({ ord: "ORD-0018", cot: "COT-0041", comprador_id: "c-juan", proveedor_id: "p-el-constructor", items: [linea("esmeril", "p-el-constructor", 3, 27900)], estado: "pendiente", minutos: 5 * 60 });


  // ---- Historial adicional de pedidos (varios meses, distintos compradores y estados) ----
  const ofertaVigente = (sku, pid) => productos.find((p) => p.id === idOferta(sku, pid));
  const lineaDe = (sku, pid, cantidad) => linea(sku, pid, cantidad, ofertaVigente(sku, pid).precio);
  const extra = [
    // [ord, cot, comprador, proveedor, [[sku, cant], ...], estado, días atrás]
    ["ORD-0001", "COT-0101", "c-rivas", "p-maipu-norte", [["martillo", 6], ["alicate", 6], ["huincha", 10]], "entregada", 78],
    ["ORD-0002", "COT-0102", "c-juan", "p-la-florida", [["arena", 40], ["cal", 20]], "entregada", 71],
    ["ORD-0003", "COT-0103", "c-mora", "p-aceros-pudahuel", [["fierro", 60], ["malla", 8]], "entregada", 66],
    ["ORD-0004", "COT-0104", "c-ortiz", "p-nunoa-tools", [["atornillador", 2], ["lijadora", 1]], "entregada", 58],
    ["ORD-0005", "COT-0105", "c-vega", "p-epp-total", [["casco", 12], ["chaleco", 12], ["guantes", 12]], "entregada", 52],
    ["ORD-0006", "COT-0106", "c-juan", "p-maipu-norte", [["anclaje", 8], ["tarugo", 10]], "entregada", 47],
    ["ORD-0007", "COT-0107", "c-soto", "p-gasfiteria-central", [["tubo-pvc", 6], ["teflon", 5], ["sifon", 2]], "entregada", 41],
    ["ORD-0008", "COT-0108", "c-norte", "p-la-florida", [["osb", 14], ["yeso-carton", 30]], "entregada", 36],
    ["ORD-0010", "COT-0109", "c-mora", "p-san-pedro", [["rotomartillo", 2], ["tornillo", 20]], "entregada", 30],
    ["ORD-0011", "COT-0110", "c-lagos", "p-color-hogar", [["esmalte", 6], ["pintura", 4]], "entregada", 24],
    ["ORD-0019", "COT-0111", "c-juan", "p-nunoa-tools", [["sierra", 1], ["caladora", 1]], "en_camino", 1],
    ["ORD-0020", "COT-0112", "c-ortiz", "p-electro-sur", [["ampolleta", 10], ["automatico", 6]], "preparando", 0.6],
    ["ORD-0021", "COT-0113", "c-vega", "p-gasfiteria-central", [["llave-lavamanos", 3]], "pendiente", 0.2],
    ["ORD-0022", "COT-0114", "c-lagos", "p-maipu-norte", [["destornilladores", 2], ["nivel", 2]], "cancelada", 12],
  ];
  for (const [ord, cot, comprador_id, proveedor_id, lineas, estado, dias] of extra) {
    pedido({ ord, cot, comprador_id, proveedor_id, items: lineas.map(([sku, c]) => lineaDe(sku, proveedor_id, c)), estado, minutos: Math.round(dias * DAY) });
  }

  // Cotizaciones abiertas (con conversación)
  cotizaciones.push(
    { id: "COT-0040", comprador_id: "c-juan", proveedor_id: "p-los-andes", items_solicitados: [solicitada("tornillo", "p-los-andes", 40)], entrega: entregaDemo, estado: "negociando", creado_en: ago(60 * 30) },
    { id: "COT-0031", comprador_id: "c-soto", proveedor_id: "p-san-pedro", items_solicitados: [solicitada("esmeril", "p-san-pedro", 3)], entrega: { ...entregaDemo, comuna: "Ñuñoa", direccion: "Los Alerces 455" }, estado: "solicitada", creado_en: ago(60 * 5) },
    { id: "COT-0032", comprador_id: "c-norte", proveedor_id: "p-san-pedro", items_solicitados: [solicitada("taladro", "p-san-pedro", 5)], entrega: { ...entregaDemo, comuna: "Quilicura", direccion: "Av. Presidente Frei 8800" }, estado: "solicitada", creado_en: ago(60 * 2) },
    { id: "COT-0033", comprador_id: "c-juan", proveedor_id: "p-nunoa-tools", items_solicitados: [solicitada("rotomartillo", "p-nunoa-tools", 1), solicitada("atornillador", "p-nunoa-tools", 2)], entrega: entregaDemo, estado: "solicitada", creado_en: ago(60 * 3) },
    { id: "COT-0034", comprador_id: "c-mora", proveedor_id: "p-san-pedro", items_solicitados: [solicitada("tornillo", "p-san-pedro", 60), solicitada("cemento", "p-san-pedro", 20)], entrega: { ...entregaDemo, comuna: "Pudahuel", direccion: "Camino Lo Boza 2100" }, estado: "solicitada", creado_en: ago(60 * 1.5) }
  );
  const vt = (id, cot, version, items, estado, minutos) => versiones_cotizacion.push({ id, cotizacion_id: cot, version, items, total: total(items), estado, creado_en: ago(minutos) });
  vt("v-40-1", "COT-0040", 1, [linea("tornillo", "p-los-andes", 40, 3100)], "reemplazada", 60 * 29);
  vt("v-40-2", "COT-0040", 2, [linea("tornillo", "p-los-andes", 40, 2900)], "vigente", 60 * 26);

  const conv = (id, tipo, visibilidad, comprador_id, proveedor_id, referencia, cotizacion_id, orden_id, minutos) =>
    ({ id, tipo, visibilidad, comprador_id, proveedor_id, referencia, cotizacion_id, orden_id, creado_en: ago(minutos) });
  const conversaciones = [
    conv("cv-1", "pedido", "privada", "c-juan", "p-san-pedro", { tipo: "orden", id: "ORD-0016", etiqueta: "ORD-0016 · Taladro y esmeril" }, "COT-0042", "ORD-0016", 60 * 52),
    conv("cv-2", "pedido", "privada", "c-juan", "p-los-andes", { tipo: "cotizacion", id: "COT-0040", etiqueta: "COT-0040 · Tornillos madera" }, "COT-0040", null, 60 * 30),
    conv("cv-3", "consulta", "publica", "c-juan", "p-el-constructor", { tipo: "producto", id: idOferta("tornillo", "p-el-constructor"), etiqueta: nombreSku("tornillo") }, null, null, 60 * 20),
    conv("cv-4", "pedido", "privada", "c-juan", "p-del-valle", { tipo: "orden", id: "ORD-0009", etiqueta: "ORD-0009 · Pintura látex" }, "COT-0028", "ORD-0009", 60 * 24 * 14),
    conv("cv-5", "consulta", "publica", "c-rivas", "p-san-pedro", { tipo: "producto", id: idOferta("tornillo", "p-san-pedro"), etiqueta: nombreSku("tornillo") }, null, null, 60 * 8),
    conv("cv-6", "pedido", "privada", "c-soto", "p-san-pedro", { tipo: "cotizacion", id: "COT-0031", etiqueta: "COT-0031 · Esmeril angular" }, "COT-0031", null, 60 * 5),
    conv("cv-7", "consulta", "privada", "c-norte", "p-san-pedro", { tipo: "producto", id: idOferta("esmeril", "p-san-pedro"), etiqueta: nombreSku("esmeril") }, null, null, 60 * 3),
    conv("cv-8", "pedido", "privada", "c-norte", "p-san-pedro", { tipo: "cotizacion", id: "COT-0032", etiqueta: "COT-0032 · Taladro percutor" }, "COT-0032", null, 60 * 2),
    conv("cv-9", "pedido", "privada", "c-juan", "p-nunoa-tools", { tipo: "cotizacion", id: "COT-0033", etiqueta: "COT-0033 · Rotomartillo y atornilladores" }, "COT-0033", null, 60 * 3),
    conv("cv-10", "pedido", "privada", "c-mora", "p-san-pedro", { tipo: "cotizacion", id: "COT-0034", etiqueta: "COT-0034 · Tornillos y cemento" }, "COT-0034", null, 60 * 1.5),
    conv("cv-11", "consulta", "publica", "c-ortiz", "p-nunoa-tools", { tipo: "producto", id: idOferta("lijadora", "p-nunoa-tools"), etiqueta: nombreSku("lijadora") }, null, null, 60 * 26),
    conv("cv-12", "consulta", "publica", "c-vega", "p-epp-total", { tipo: "producto", id: idOferta("casco", "p-epp-total"), etiqueta: nombreSku("casco") }, null, null, 60 * 40),
  ];

  let n = 0;
  const FULL = { comprador: true, proveedor: true };
  const m = (conversacion_id, autor_rol, texto, minutes, extra = {}, leido = FULL) => ({
    id: `m-seed-${++n}`, conversacion_id, autor_rol, tipo: "texto", texto, version_id: null, leido, creado_en: ago(minutes), ...extra,
  });
  const sys = (cv, texto, minutes) => m(cv, "sistema", texto, minutes, { tipo: "sistema" });
  const offer = (cv, version_id, minutes, leido) => m(cv, "proveedor", "", minutes, { tipo: "oferta", version_id }, leido);

  const mensajes = [
    sys("cv-1", "Conversación abierta para COT-0042.", 60 * 52),
    m("cv-1", "comprador", "Hola, necesito 2 taladros y 1 esmeril. ¿Pueden cotizar?", 60 * 52),
    offer("cv-1", "v-0042-1", 60 * 51),
    m("cv-1", "comprador", "¿Me pueden mejorar un poco el precio?", 60 * 50.5),
    offer("cv-1", "v-0042-2", 60 * 50),
    sys("cv-1", "Juan Pérez aceptó la versión 2. Se generó la orden ORD-0016.", 60 * 49),
    m("cv-1", "proveedor", "Hola Juan, tu pedido ORD-0016 ya está listo para despacho.", 30, {}, { comprador: false, proveedor: true }),
    m("cv-1", "proveedor", "Sale hoy entre las 15:00 y 18:00.", 28, {}, { comprador: false, proveedor: true }),
    sys("cv-2", "Conversación abierta para COT-0040.", 60 * 30),
    m("cv-2", "comprador", "Necesito 40 cajas de tornillos, ¿qué precio me hacen?", 60 * 30),
    offer("cv-2", "v-40-1", 60 * 29),
    m("cv-2", "comprador", "Por volumen, ¿pueden bajar algo?", 60 * 28),
    offer("cv-2", "v-40-2", 60 * 26),
    m("cv-3", "comprador", "¿Hacen despacho a Maipú y desde qué monto?", 60 * 20),
    m("cv-3", "proveedor", "Sí, despachamos a Maipú desde $60.000 de compra, con costo de $6.000.", 60 * 19, {}, { comprador: false, proveedor: true }),
    m("cv-3", "proveedor", "¿Necesitas que lo agreguemos a una cotización?", 60 * 19, {}, { comprador: false, proveedor: true }),
    sys("cv-4", "Conversación abierta para COT-0028.", 60 * 24 * 14),
    offer("cv-4", "v-0028-1", 60 * 24 * 14),
    sys("cv-4", "Juan Pérez aceptó la versión 1. Se generó la orden ORD-0009.", 60 * 24 * 14),
    sys("cv-4", "La orden ORD-0009 fue marcada como entregada.", 60 * 24 * 13),
    m("cv-4", "proveedor", "Gracias por tu compra, cualquier duda escríbenos.", 60 * 24 * 13),
    m("cv-5", "comprador", "¿Tienen stock de 100 cajas de tornillos para esta semana?", 60 * 8, {}, { comprador: true, proveedor: false }),
    sys("cv-6", "Conversación abierta para COT-0031.", 60 * 5),
    m("cv-6", "comprador", "Necesito 3 esmeriles, ¿me cotizan?", 60 * 5, {}, { comprador: true, proveedor: false }),
    m("cv-7", "comprador", "¿El esmeril incluye discos de repuesto?", 60 * 3, {}, { comprador: true, proveedor: false }),
    sys("cv-8", "Conversación abierta para COT-0032.", 60 * 2),
    m("cv-8", "comprador", "Necesito 5 taladros para una obra, ¿me cotizan?", 60 * 2, {}, { comprador: true, proveedor: false }),
    sys("cv-9", "Conversación abierta para COT-0033.", 60 * 3),
    m("cv-9", "comprador", "Hola, necesito 1 rotomartillo y 2 atornilladores inalámbricos. ¿Tienen stock esta semana?", 60 * 3, {}, { comprador: true, proveedor: false }),
    sys("cv-10", "Conversación abierta para COT-0034.", 60 * 1.5),
    m("cv-10", "comprador", "Necesito 60 cajas de tornillos y 20 sacos de cemento para una obra en Pudahuel.", 60 * 1.5, {}, { comprador: true, proveedor: false }),
    m("cv-11", "comprador", "¿La lijadora orbital viene con bolsa para el polvo y hojas de lija?", 60 * 26),
    m("cv-11", "proveedor", "Sí, incluye bolsa recolectora y 3 hojas de lija de distinto grano. Garantía de 12 meses.", 60 * 25, {}, { comprador: true, proveedor: true }),
    m("cv-12", "comprador", "¿Los cascos tienen certificación y se pueden pedir con logo de la empresa?", 60 * 40),
    m("cv-12", "proveedor", "Son certificados y podemos estampar el logo desde 50 unidades, con 7 días de plazo.", 60 * 39, {}, { comprador: true, proveedor: true }),
  ];

  const au = (id, conversacion_id, actor_rol, accion, detalle, minutos, proveedor_id = null) =>
    ({ id, conversacion_id, proveedor_id, actor_rol, accion, detalle, creado_en: ago(minutos) });
  const registro_auditoria = [
    au("a-seed-1", "cv-1", "proveedor", "oferta_enviada", "Versión 1 de COT-0042", 60 * 51),
    au("a-seed-2", "cv-1", "proveedor", "oferta_enviada", "Versión 2 de COT-0042", 60 * 50),
    au("a-seed-3", "cv-1", "comprador", "oferta_aceptada", "Versión 2 de COT-0042 · orden ORD-0016", 60 * 49),
    au("a-seed-4", null, "proveedor", "precio_actualizado", "Taladro Percutor 700W · $32.990", 60 * 30, "p-san-pedro"),
  ];

  const favoritos = [
    { id: "f-1", comprador_id: "c-juan", tipo: "producto", ref_id: "taladro" },
    { id: "f-2", comprador_id: "c-juan", tipo: "producto", ref_id: "esmeril" },
    { id: "f-3", comprador_id: "c-juan", tipo: "proveedor", ref_id: "p-los-andes" },
    { id: "f-4", comprador_id: "c-juan", tipo: "proveedor", ref_id: "p-san-pedro" },
  ];

  return { categorias, catalogo, productos, proveedores, compradores, favoritos, cotizaciones, versiones_cotizacion, ordenes, conversaciones, mensajes, registro_auditoria };
}

export { total as calcularTotal };
