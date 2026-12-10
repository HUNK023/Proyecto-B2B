// Detecta intentos de sacar la negociación de la plataforma:
// teléfonos, correos, enlaces o menciones a otras apps de mensajería.
const RULES = [
  { re: /(\+?56[\s-]?)?9[\s-]?\d{4}[\s-]?\d{4}/, motivo: "un número de teléfono" },
  { re: /\+\d[\d\s-]{8,}/, motivo: "un número de teléfono" },
  { re: /\d{9,}/, motivo: "un número de teléfono" },
  { re: /[\w.+-]+@[\w-]+\.[\w.]+/, motivo: "un correo electrónico" },
  { re: /(https?:\/\/|www\.)\S+|\b[\w-]+\.(com|cl|net|org)\b/i, motivo: "un enlace" },
  { re: /\b(whats?app|wsp|wasap|telegram|instagram|facebook)\b/i, motivo: "otra aplicación de mensajería" },
];

export function detectarContactoExterno(texto) {
  // Los montos ($12.500.000) no son teléfonos
  const limpio = texto.replace(/\$\s?[\d.,]+/g, " ");
  for (const { re, motivo } of RULES) {
    if (re.test(limpio)) return motivo;
  }
  return null;
}
