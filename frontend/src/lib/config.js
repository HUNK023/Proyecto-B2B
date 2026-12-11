// Configuración pública del proyecto. Estos valores pueden estar en el código del navegador:
// la clave "publishable" de Supabase está pensada para eso (la seguridad la dan las reglas RLS).
// NUNCA pegues aquí la clave "service_role" ni la contraseña de la base de datos.
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? "https://aweoyklajlzhcqsbivfi.supabase.co";
export const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_KEY ?? "sb_publishable_szmCPPbXAB1mEVoCoI23KQ_ID67V9Mc";

// ID de medición de Google Analytics 4 (empieza con "G-"). Déjalo vacío para desactivar Analytics.
export const GA_ID = import.meta.env.VITE_GA_ID ?? "G-9WR4J0ELCF";
