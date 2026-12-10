import { useState } from "react";
import { Package, Drill, Hammer, PaintBucket, Layers, Wrench, Lightbulb, Ruler, Droplets, HardHat } from "lucide-react";
import taladroSvg from "../assets/products/taladro.svg";
import esmerilSvg from "../assets/products/esmeril.svg";
import tornilloSvg from "../assets/products/tornillo.svg";
import cementoSvg from "../assets/products/cemento.svg";
import pinturaSvg from "../assets/products/pintura.svg";
import cableSvg from "../assets/products/cable.svg";
import "./ProductImage.css";

// Según el nombre del producto: foto real opcional (public/images/products/<file>)
// y, si no existe, la ilustración genérica incluida en src/assets/products.
const FOTOS = [
  { re: /taladro/i, file: "taladro.jpg", art: taladroSvg },
  { re: /esmeril|amoladora/i, file: "esmeril.jpg", art: esmerilSvg },
  { re: /tornillo|perno|clavo/i, file: "tornillo.jpg", art: tornilloSvg },
  { re: /cemento|mortero|hormig/i, file: "cemento.jpg", art: cementoSvg },
  { re: /pintur|látex|latex/i, file: "pintura.jpg", art: pinturaSvg },
  { re: /cable/i, file: "cable.jpg", art: cableSvg },
];

// Ilustración de respaldo (ícono + color) cuando no hay foto o no carga
const ESTILOS = [
  { re: /casco|guante|lente|chaleco|zapato|mascarilla|respirador/i, Icon: HardHat, hue: 45 },
  { re: /pvc|monomando|sifón|sifon|teflón|teflon|flexible|lavamanos/i, Icon: Droplets, hue: 195 },
  { re: /taladro|esmeril|sierra|eléctric|electric/i, Icon: Drill, hue: 24 },
  { re: /tornillo|perno|clavo|fijaci|llave/i, Icon: Wrench, hue: 215 },
  { re: /cemento|arena|mortero|hormig|construc|ladrillo/i, Icon: Layers, hue: 35 },
  { re: /pintur|látex|latex|barniz|brocha/i, Icon: PaintBucket, hue: 150 },
  { re: /martillo|herramienta/i, Icon: Hammer, hue: 8 },
  { re: /ampolleta|luz|cable|enchufe/i, Icon: Lightbulb, hue: 48 },
  { re: /cinta|huincha|metro|nivel/i, Icon: Ruler, hue: 265 },
];

const BASE = import.meta.env.BASE_URL ?? "/";

// Lista de fuentes a probar, en orden: foto indicada o por nombre, luego ilustración
function fuentes(image, name) {
  const lista = [];
  const match = FOTOS.find((f) => f.re.test(name));
  if (image) lista.push(/^https?:/.test(image) ? image : BASE + image.replace(/^\//, ""));
  else if (match) lista.push(`${BASE}images/products/${match.file}`);
  if (match) lista.push(match.art);
  return lista;
}

export default function ProductImage({ name = "", image, iconSize = 28 }) {
  const [intento, setIntento] = useState(0);
  const src = fuentes(image, name)[intento];
  const estilo = ESTILOS.find((e) => e.re.test(name)) ?? { Icon: Package, hue: 220 };
  const { Icon, hue } = estilo;

  if (src) {
    return (
      <img className="product-img" src={src} alt={name} loading="lazy" onError={() => setIntento((i) => i + 1)} />
    );
  }
  return (
    <span
      className="product-img product-img-fallback"
      role="img"
      aria-label={name}
      style={{
        background: `linear-gradient(135deg, hsl(${hue} 85% 94%), hsl(${hue} 70% 86%))`,
        color: `hsl(${hue} 55% 38%)`,
      }}
    >
      <Icon size={iconSize} strokeWidth={1.6} />
    </span>
  );
}
