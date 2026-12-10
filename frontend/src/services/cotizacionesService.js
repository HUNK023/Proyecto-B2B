import { getState, setState, newId } from "../data/db";
import { SESSION } from "../data/seed";
import { siguienteNumero } from "./ids";
import { detectarContactoExterno } from "./antifraude";
import { evento } from "../lib/analytics";

const now = () => new Date().toISOString();
const fechaCorta = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString("es-CL", { day: "numeric", month: "long" });

/**
 * Envía la solicitud armada en el asistente de cotización.
 * Crea UNA cotización + UNA conversación (pestaña "Pedidos") por cada ferretería elegida,
 * deja el mensaje inicial y el registro de auditoría.
 *
 * grupos: [{ proveedor_id, lineas: [{ producto_id, nombre, cantidad, precio_referencia }] }]
 * entrega: { direccion, comuna, fecha, notas }
 */
export function enviarSolicitud({ grupos, entrega }) {
  const motivo = detectarContactoExterno(entrega.notas ?? "");
  if (motivo) {
    return {
      ok: false,
      error: `Las notas no pueden incluir ${motivo}. Los datos de contacto se comparten cuando la orden se entrega.`,
    };
  }

  const creadas = [];
  setState((s) => {
    let next = s;
    for (const g of grupos) {
      const cot = {
        id: siguienteNumero(next.cotizaciones, "COT"),
        comprador_id: SESSION.comprador.id,
        proveedor_id: g.proveedor_id,
        items_solicitados: g.lineas,
        entrega,
        estado: "solicitada",
        creado_en: now(),
      };
      const cv = {
        id: newId("cv"),
        tipo: "pedido",
        visibilidad: "privada",
        comprador_id: SESSION.comprador.id,
        proveedor_id: g.proveedor_id,
        referencia: { tipo: "cotizacion", id: cot.id, etiqueta: `${cot.id} · ${g.lineas.map((l) => l.nombre).slice(0, 2).join(", ")}${g.lineas.length > 2 ? "…" : ""}` },
        cotizacion_id: cot.id,
        orden_id: null,
        creado_en: now(),
      };
      const detalle = g.lineas.map((l) => `${l.cantidad} × ${l.nombre}`).join("; ");
      const resumen = `Solicito cotización de: ${detalle}. Entrega en ${entrega.direccion}, ${entrega.comuna}, para el ${fechaCorta(entrega.fecha)}.${entrega.notas ? ` Notas: ${entrega.notas}` : ""}`;
      const base = { tipo: "texto", version_id: null, creado_en: now() };
      next = {
        ...next,
        cotizaciones: [...next.cotizaciones, cot],
        conversaciones: [...next.conversaciones, cv],
        mensajes: [
          ...next.mensajes,
          { id: newId("m"), conversacion_id: cv.id, autor_rol: "sistema", ...base, tipo: "sistema", texto: `Conversación abierta para ${cot.id}.`, leido: { comprador: true, proveedor: true } },
          { id: newId("m"), conversacion_id: cv.id, autor_rol: "comprador", ...base, texto: resumen, leido: { comprador: true, proveedor: false } },
        ],
        registro_auditoria: [
          ...next.registro_auditoria,
          { id: newId("a"), conversacion_id: cv.id, actor_rol: "comprador", accion: "cotizacion_solicitada", detalle: `${cot.id} · ${g.lineas.length} producto(s)`, creado_en: now() },
        ],
      };
      creadas.push({ cotizacion_id: cot.id, conversacion_id: cv.id, proveedor_id: g.proveedor_id });
    }
    return next;
  });
  evento("cotizacion_enviada", { proveedores: creadas.length });
  return { ok: true, creadas };
}

export const nombreProveedor = (id) => getState().proveedores.find((p) => p.id === id)?.nombre ?? id;
