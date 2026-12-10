import { useMemo } from "react";
import { useDb } from "./useDb";
import { getState, setState, newId } from "../data/db";
import { SESSION, calcularTotal } from "../data/seed";
import { detectarContactoExterno } from "./antifraude";
import { siguienteNumero } from "./ids";
import { avanzarOrden } from "./ordenesService";
import { evento } from "../lib/analytics";

const now = () => new Date().toISOString();
const otro = (rol) => (rol === "comprador" ? "proveedor" : "comprador");

export { useDb };

/* ---------- Lecturas ---------- */

export function useConversaciones(rol) {
  const db = useDb();
  return useMemo(() => {
    const yo = SESSION[rol].id;
    return db.conversaciones
      .filter((c) => (rol === "comprador" ? c.comprador_id === yo : c.proveedor_id === yo))
      .map((c) => {
        const msgs = db.mensajes.filter((m) => m.conversacion_id === c.id);
        const ultimo = msgs[msgs.length - 1];
        const contraparte =
          rol === "comprador"
            ? db.proveedores.find((p) => p.id === c.proveedor_id)
            : db.compradores.find((p) => p.id === c.comprador_id);
        return {
          ...c,
          contraparte,
          ultimo,
          noLeidos: msgs.filter((m) => !m.leido[rol] && m.autor_rol !== rol).length,
          orden: db.ordenes.find((o) => o.id === c.orden_id) ?? null,
          cotizacion: db.cotizaciones.find((q) => q.id === c.cotizacion_id) ?? null,
        };
      })
      .sort((a, b) => (b.ultimo?.creado_en ?? b.creado_en).localeCompare(a.ultimo?.creado_en ?? a.creado_en));
  }, [db, rol]);
}

export function useConversacion(id) {
  const db = useDb();
  return useMemo(() => {
    if (!id) return null;
    const c = db.conversaciones.find((x) => x.id === id);
    if (!c) return null;
    const versiones = c.cotizacion_id
      ? db.versiones_cotizacion.filter((v) => v.cotizacion_id === c.cotizacion_id).sort((a, b) => a.version - b.version)
      : [];
    return {
      mensajes: db.mensajes.filter((m) => m.conversacion_id === id),
      versiones,
      versionPorId: Object.fromEntries(versiones.map((v) => [v.id, v])),
      auditoria: db.registro_auditoria.filter((a) => a.conversacion_id === id).slice(-6).reverse(),
      producto: c.referencia.tipo === "producto" ? db.productos.find((p) => p.id === c.referencia.id) : null,
      cotizacion: db.cotizaciones.find((q) => q.id === c.cotizacion_id) ?? null,
      orden: db.ordenes.find((o) => o.id === c.orden_id) ?? null,
      proveedor: db.proveedores.find((p) => p.id === c.proveedor_id),
      comprador: db.compradores.find((p) => p.id === c.comprador_id),
      productos: db.productos,
    };
  }, [db, id]);
}

/* ---------- Escrituras (todas dejan registro de auditoría) ---------- */

const audit = (s, conversacion_id, actor_rol, accion, detalle) => ({
  ...s,
  registro_auditoria: [...s.registro_auditoria, { id: newId("a"), conversacion_id, actor_rol, accion, detalle, creado_en: now() }],
});

const addMsg = (s, conversacion_id, autor_rol, partial) => ({
  ...s,
  mensajes: [
    ...s.mensajes,
    {
      id: newId("m"), conversacion_id, autor_rol, tipo: "texto", texto: "", version_id: null,
      leido: { comprador: autor_rol === "comprador", proveedor: autor_rol === "proveedor" },
      creado_en: now(), ...partial,
    },
  ],
});

export function marcarLeida(conversacion_id, rol) {
  const hay = getState().mensajes.some((m) => m.conversacion_id === conversacion_id && !m.leido[rol]);
  if (!hay) return;
  setState((s) => ({
    ...s,
    mensajes: s.mensajes.map((m) =>
      m.conversacion_id === conversacion_id && !m.leido[rol] ? { ...m, leido: { ...m.leido, [rol]: true } } : m
    ),
  }));
}

export function enviarMensaje({ conversacion_id, rol, texto }) {
  const limpio = texto.trim();
  if (!limpio) return { ok: false };
  const motivo = detectarContactoExterno(limpio);
  if (motivo) {
    setState((s) => audit(s, conversacion_id, rol, "contacto_externo_bloqueado", `Mensaje bloqueado: contenía ${motivo}`));
    return {
      ok: false,
      error: `No se envió: el mensaje contiene ${motivo}. Para tu seguridad, los datos de contacto se comparten solo cuando la orden se entrega.`,
    };
  }
  setState((s) => addMsg(s, conversacion_id, rol, { texto: limpio }));
  return { ok: true };
}

// Comprador: convierte una consulta sobre un producto en una cotización formal
export function pedirCotizacion({ conversacion_id, cantidad }) {
  setState((s) => {
    const c = s.conversaciones.find((x) => x.id === conversacion_id);
    const oferta = s.productos.find((p) => p.id === c.referencia.id);
    const prod = { id: oferta.id, nombre: s.catalogo.find((k) => k.id === oferta.sku).nombre };
    const cot = {
      id: siguienteNumero(s.cotizaciones, "COT"),
      comprador_id: c.comprador_id, proveedor_id: c.proveedor_id,
      items_solicitados: [{ producto_id: prod.id, nombre: prod.nombre, cantidad }],
      entrega: null, estado: "solicitada", creado_en: now(),
    };
    let next = {
      ...s,
      cotizaciones: [...s.cotizaciones, cot],
      conversaciones: s.conversaciones.map((x) =>
        x.id === conversacion_id
          ? { ...x, tipo: "pedido", visibilidad: "privada", cotizacion_id: cot.id, referencia: { tipo: "cotizacion", id: cot.id, etiqueta: `${cot.id} · ${prod.nombre}` } }
          : x
      ),
    };
    next = addMsg(next, conversacion_id, "sistema", { tipo: "sistema", texto: `Se solicitó la cotización ${cot.id} (${cantidad} × ${prod.nombre}).` });
    return audit(next, conversacion_id, "comprador", "cotizacion_solicitada", `${cot.id} · ${cantidad} × ${prod.nombre}`);
  });
}

// Proveedor: cada oferta es una versión NUEVA; la anterior queda "reemplazada" y no se edita.
export function enviarOferta({ conversacion_id, items }) {
  setState((s) => {
    const c = s.conversaciones.find((x) => x.id === conversacion_id);
    const previas = s.versiones_cotizacion.filter((v) => v.cotizacion_id === c.cotizacion_id);
    const version = previas.length + 1;
    const nueva = {
      id: newId("v"), cotizacion_id: c.cotizacion_id, version, items,
      total: calcularTotal(items), estado: "vigente", creado_en: now(),
    };
    let next = {
      ...s,
      versiones_cotizacion: [
        ...s.versiones_cotizacion.map((v) => (v.cotizacion_id === c.cotizacion_id && v.estado === "vigente" ? { ...v, estado: "reemplazada" } : v)),
        nueva,
      ],
      cotizaciones: s.cotizaciones.map((q) => (q.id === c.cotizacion_id ? { ...q, estado: "negociando" } : q)),
    };
    next = addMsg(next, conversacion_id, "proveedor", { tipo: "oferta", version_id: nueva.id });
    return audit(next, conversacion_id, "proveedor", "oferta_enviada", `Versión ${version} de ${c.cotizacion_id}`);
  });
}

export function responderOferta({ conversacion_id, version_id, aceptar }) {
  evento(aceptar ? "oferta_aceptada" : "oferta_rechazada");
  setState((s) => {
    const c = s.conversaciones.find((x) => x.id === conversacion_id);
    const v = s.versiones_cotizacion.find((x) => x.id === version_id);
    if (!v || v.estado !== "vigente") return s; // solo la versión vigente puede responderse
    let next = {
      ...s,
      versiones_cotizacion: s.versiones_cotizacion.map((x) => (x.id === version_id ? { ...x, estado: aceptar ? "aceptada" : "rechazada" } : x)),
    };
    if (aceptar) {
      const orden = {
        id: siguienteNumero(s.ordenes, "ORD"),
        cotizacion_id: c.cotizacion_id, comprador_id: c.comprador_id, proveedor_id: c.proveedor_id,
        items: v.items, total: v.total, estado: "pendiente", creado_en: now(),
      };
      next = {
        ...next,
        ordenes: [...next.ordenes, orden],
        cotizaciones: next.cotizaciones.map((q) => (q.id === c.cotizacion_id ? { ...q, estado: "aceptada" } : q)),
        conversaciones: next.conversaciones.map((x) => (x.id === c.id ? { ...x, orden_id: orden.id, referencia: { tipo: "orden", id: orden.id, etiqueta: `${orden.id} · ${x.referencia.etiqueta.split(" · ")[1] ?? ""}` } } : x)),
      };
      next = addMsg(next, c.id, "sistema", { tipo: "sistema", texto: `Se aceptó la versión ${v.version}. Se generó la orden ${orden.id}.` });
      return audit(next, c.id, "comprador", "oferta_aceptada", `Versión ${v.version} de ${c.cotizacion_id} · orden ${orden.id}`);
    }
    next = addMsg(next, c.id, "sistema", { tipo: "sistema", texto: `Se rechazó la versión ${v.version}. El proveedor puede enviar una nueva oferta.` });
    return audit(next, c.id, "comprador", "oferta_rechazada", `Versión ${v.version} de ${c.cotizacion_id}`);
  });
}

// Proveedor: marca la orden como entregada (desbloquea los datos de contacto)
export function marcarEntregada({ conversacion_id }) {
  const c = getState().conversaciones.find((x) => x.id === conversacion_id);
  // avanza paso a paso hasta "entregada"; cada paso queda en el registro
  for (let i = 0; i < 3; i++) {
    const o = getState().ordenes.find((x) => x.id === c.orden_id);
    if (!o || o.estado === "entregada" || o.estado === "cancelada") break;
    avanzarOrden(o.id);
  }
}

// Comprador: abre (o retoma) una consulta general con una ferretería
export function abrirConsulta({ proveedor_id }) {
  const s = getState();
  const yo = SESSION.comprador.id;
  const previa = s.conversaciones.find((c) => c.comprador_id === yo && c.proveedor_id === proveedor_id && c.tipo === "consulta" && c.referencia.tipo === "proveedor");
  if (previa) return previa.id;
  const prov = s.proveedores.find((p) => p.id === proveedor_id);
  const id = newId("cv");
  setState((st) => ({
    ...st,
    conversaciones: [...st.conversaciones, { id, tipo: "consulta", visibilidad: "privada", comprador_id: yo, proveedor_id, referencia: { tipo: "proveedor", id: proveedor_id, etiqueta: `Consulta a ${prov.nombre}` }, cotizacion_id: null, orden_id: null, creado_en: now() }],
    mensajes: [...st.mensajes, { id: newId("m"), conversacion_id: id, autor_rol: "sistema", tipo: "sistema", texto: `Consulta abierta con ${prov.nombre}.`, version_id: null, leido: { comprador: true, proveedor: true }, creado_en: now() }],
  }));
  return id;
}

export { otro };
