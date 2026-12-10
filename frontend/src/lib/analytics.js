import { GA_ID } from "./config";

const CLAVE = "abantra-analytics"; // "si" | "no"
let activo = false;

export const analyticsConfigurado = () => Boolean(GA_ID);

export function consentimiento() {
  try { return localStorage.getItem(CLAVE); } catch { return null; }
}

export function guardarConsentimiento(valor) {
  try { localStorage.setItem(CLAVE, valor); } catch { /* sin almacenamiento */ }
  if (valor === "si") iniciarAnalytics();
}

// Carga Google Analytics solo si hay un ID configurado y la persona aceptó.
export function iniciarAnalytics() {
  if (activo || !GA_ID || consentimiento() !== "si") return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); };
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(s);
  window.gtag("js", new Date());
  window.gtag("config", GA_ID, { send_page_view: false });
  activo = true;
}

// La plataforma es de una sola página: cada cambio de pantalla se registra como una vista.
export function vista(clave, titulo) {
  if (!activo) return;
  window.gtag("event", "page_view", { page_title: titulo ?? clave, page_location: window.location.href, page_path: `/${clave}` });
}

export function evento(nombre, params = {}) {
  if (!activo) return;
  window.gtag("event", nombre, params);
}
