let enNube = false;
export const marcarNube = (v) => { enNube = v; };

// Números correlativos (COT-0042, ORD-0016) a partir del mayor existente, para no repetir nunca.
// En la nube cada persona solo ve sus propios registros, así que el correlativo podría repetirse
// entre usuarios: se agrega un sufijo corto aleatorio (COT-0042-k3f).
export function siguienteNumero(lista, prefijo) {
  const max = lista.reduce((m, x) => {
    const n = parseInt(String(x.id).replace(`${prefijo}-`, ""), 10);
    return Number.isFinite(n) ? Math.max(m, n) : m;
  }, 0);
  const base = `${prefijo}-${String(max + 1).padStart(4, "0")}`;
  return enNube ? `${base}-${Math.random().toString(36).slice(2, 5)}` : base;
}
