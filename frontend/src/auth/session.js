import { SESSION } from "../data/seed";
import { supabase } from "../lib/supabase";
import { detenerNube } from "../data/nube";

// Datos de quien está usando la app. "modo": "nube" (con cuenta) o "local" (demostración sin conexión).
export const usuario = { modo: "local", email: null, rolInicial: "comprador", disponibles: ["comprador", "proveedor"] };

export async function cargarPerfil(user) {
  const { data, error } = await supabase.from("perfiles").select("*").eq("user_id", user.id).maybeSingle();
  if (error) throw new Error(`perfil: ${error.message}`);
  if (!data) throw new Error("Tu cuenta no tiene perfil. Vuelve a registrarte o revisa que el script 01_schema.sql se haya ejecutado completo.");
  return data;
}

// Ajusta SESSION (que leen los servicios) según el perfil de Supabase
export async function activarPerfil(user, perfil) {
  const { data: comp } = perfil.comprador_id ? await supabase.from("compradores").select("id,nombre").eq("id", perfil.comprador_id).maybeSingle() : { data: null };
  const { data: prov } = perfil.proveedor_id ? await supabase.from("proveedores").select("id,nombre").eq("id", perfil.proveedor_id).maybeSingle() : { data: null };
  const disponibles = [];
  if (comp) { SESSION.comprador = { id: comp.id, nombre: comp.nombre }; disponibles.push("comprador"); }
  if (prov) { SESSION.proveedor = { id: prov.id, nombre: prov.nombre }; disponibles.push("proveedor"); }
  if (!disponibles.length) throw new Error("Tu cuenta no está asociada a un comprador ni a un proveedor.");
  usuario.modo = "nube";
  usuario.email = user.email;
  usuario.disponibles = disponibles;
  usuario.rolInicial = disponibles.includes(perfil.rol) ? perfil.rol : disponibles[0];
}

export function activarModoLocal() {
  usuario.modo = "local";
  usuario.email = null;
  usuario.disponibles = ["comprador", "proveedor"];
  usuario.rolInicial = "comprador";
}

export async function cerrarSesion() {
  try {
    if (usuario.modo === "nube") {
      await detenerNube();
      await supabase.auth.signOut();
    }
  } finally {
    window.location.reload();
  }
}
