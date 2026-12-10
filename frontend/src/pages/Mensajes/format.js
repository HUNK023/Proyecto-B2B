const clp = new Intl.NumberFormat("es-CL");
export const money = (n) => `$${clp.format(n)}`;

export function formatTime(iso) {
  const d = new Date(iso);
  const hoy = new Date();
  const mismoDia = d.toDateString() === hoy.toDateString();
  if (mismoDia) return d.toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" });
  const ayer = new Date(hoy);
  ayer.setDate(hoy.getDate() - 1);
  if (d.toDateString() === ayer.toDateString()) return "Ayer";
  return d.toLocaleDateString("es-CL", { day: "numeric", month: "short" });
}

export const formatHour = (iso) =>
  new Date(iso).toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" });
