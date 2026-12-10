import { Zap, Wrench, Layers, Anchor, PaintBucket, Lightbulb, Droplets, HardHat } from "lucide-react";
import { useCatalogo, useCategorias } from "../../services/catalogoService";
import "./CategoryGrid.css";

const icons = {
  electricas: Zap,
  manuales: Wrench,
  materiales: Layers,
  fijaciones: Anchor,
  pinturas: PaintBucket,
  electricidad: Lightbulb,
  plomeria: Droplets,
  seguridad: HardHat,
};

export default function CategoryGrid({ active, onSelect }) {
  const categorias = useCategorias();
  const catalogo = useCatalogo();

  return (
    <section>
      <div className="section-header">
        <h3 className="section-title">Categorías</h3>
        {active && <button className="link-btn" onClick={() => onSelect(active)}>Quitar filtro</button>}
      </div>
      <div className="category-grid">
        {categorias.map((c) => {
          const Icon = icons[c.id] ?? Layers;
          const cantidad = catalogo.filter((p) => p.categoria_id === c.id).length;
          return (
            <button
              key={c.id}
              className={`category-tile${active === c.id ? " is-active" : ""}`}
              onClick={() => onSelect(c.id)}
              aria-pressed={active === c.id}
            >
              <span className="category-tile-icon">
                <Icon size={20} strokeWidth={1.8} />
              </span>
              <span className="category-tile-label">{c.nombre}</span>
              <span className="category-tile-count">{cantidad} {cantidad === 1 ? "producto" : "productos"}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
