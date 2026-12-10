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
  ];

  const proveedores = [
    { id: "p-san-pedro", nombre: "Ferretería San Pedro", comuna: "Santiago Centro", categoria: "Herramientas", rut: "76.412.883-5", verificado: true, cumplimiento: 96, respuesta_min: 12, calificacion: 4.6, resenas: 18, entrega: "Entrega 24-48 hrs", lat: -33.4372, lng: -70.6506, descripcion: "Ferretería familiar con más de 15 años vendiendo herramientas y materiales de construcción a pymes de la zona.", contacto: { telefono: "+56 9 5555 0101", email: "ventas@sanpedro.example" } },
    { id: "p-los-andes", nombre: "Ferretería Los Andes", comuna: "Estación Central", categoria: "Herramientas", rut: "77.120.456-1", verificado: true, cumplimiento: 92, respuesta_min: 25, calificacion: 4.7, resenas: 9, entrega: "Entrega 24 hrs", lat: -33.4419, lng: -70.6903, descripcion: "Especialistas en fijaciones y herramientas para maestros y contratistas.", contacto: { telefono: "+56 9 5555 0102", email: "contacto@losandes.example" } },
    { id: "p-el-constructor", nombre: "Ferretería El Constructor", comuna: "San Joaquín", categoria: "Materiales", rut: "76.998.301-K", verificado: false, cumplimiento: 84, respuesta_min: 48, calificacion: 4.5, resenas: 12, entrega: "Entrega 24-48 hrs", lat: -33.4569, lng: -70.6483, descripcion: "Materiales de construcción y herramientas para obra gruesa.", contacto: { telefono: "+56 9 5555 0103", email: "hola@elconstructor.example" } },
    { id: "p-del-valle", nombre: "Ferretería del Valle", comuna: "San Miguel", categoria: "Materiales", rut: "78.554.210-3", verificado: true, cumplimiento: 98, respuesta_min: 9, calificacion: 4.4, resenas: 7, entrega: "Entrega 24-48 hrs", lat: -33.4612, lng: -70.6721, descripcion: "Todo para terminaciones: pinturas, materiales y herramientas.", contacto: { telefono: "+56 9 5555 0104", email: "ventas@delvalle.example" } },
    { id: "p-electro-sur", nombre: "Electro Sur", comuna: "Santiago Centro", categoria: "Electricidad", rut: "76.301.552-8", verificado: true, cumplimiento: 90, respuesta_min: 30, calificacion: 4.3, resenas: 11, entrega: "Entrega 24-48 hrs", lat: -33.452, lng: -70.6602, descripcion: "Material eléctrico e iluminación para instaladores.", contacto: { telefono: "+56 9 5555 0105", email: "ventas@electrosur.example" } },
    { id: "p-color-hogar", nombre: "Color Hogar Pinturas", comuna: "Cerrillos", categoria: "Pinturas", rut: "77.640.118-2", verificado: false, cumplimiento: 88, respuesta_min: 60, calificacion: 4.5, resenas: 6, entrega: "Entrega 48-72 hrs", lat: -33.4905, lng: -70.7158, descripcion: "Pinturas, barnices y accesorios para pintores profesionales.", contacto: { telefono: "+56 9 5555 0106", email: "hola@colorhogar.example" } },
  ];

  const compradores = [
    { id: "c-juan", nombre: "Juan Pérez", empresa: "Constructora Pérez", contacto: { telefono: "+56 9 4444 0201", email: "juan@constructoraperez.example" } },
    { id: "c-rivas", nombre: "Pedro Rivas", empresa: "Constructora Rivas", contacto: { telefono: "+56 9 4444 0202", email: "pedro@rivas.example" } },
    { id: "c-soto", nombre: "María Soto", empresa: "Maestra independiente", contacto: { telefono: "+56 9 4444 0203", email: "maria.soto@example.com" } },
    { id: "c-norte", nombre: "Inmobiliaria Norte", empresa: "Inmobiliaria Norte SpA", contacto: { telefono: "+56 9 4444 0204", email: "compras@norte.example" } },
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

  // Cotizaciones abiertas (con conversación)
  cotizaciones.push(
    { id: "COT-0040", comprador_id: "c-juan", proveedor_id: "p-los-andes", items_solicitados: [solicitada("tornillo", "p-los-andes", 40)], entrega: entregaDemo, estado: "negociando", creado_en: ago(60 * 30) },
    { id: "COT-0031", comprador_id: "c-soto", proveedor_id: "p-san-pedro", items_solicitados: [solicitada("esmeril", "p-san-pedro", 3)], entrega: { ...entregaDemo, comuna: "Ñuñoa", direccion: "Los Alerces 455" }, estado: "solicitada", creado_en: ago(60 * 5) },
    { id: "COT-0032", comprador_id: "c-norte", proveedor_id: "p-san-pedro", items_solicitados: [solicitada("taladro", "p-san-pedro", 5)], entrega: { ...entregaDemo, comuna: "Quilicura", direccion: "Av. Presidente Frei 8800" }, estado: "solicitada", creado_en: ago(60 * 2) }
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
