import { Store, Star } from "lucide-react";
import { useProveedores } from "../../services/catalogoService";
import "./FeaturedSuppliers.css";

export default function FeaturedSuppliers() {
  const destacados = [...useProveedores()].sort((a, b) => b.calificacion - a.calificacion).slice(0, 4);
  return (
    <section>
      <div className="section-header">
        <h3 className="section-title">Ferreterías pymes destacadas</h3>
      </div>
      <div className="supplier-mini-grid">
        {destacados.map((s) => (
          <div key={s.id} className="supplier-mini-card">
            <span className="supplier-avatar">
              <Store size={16} strokeWidth={2} />
            </span>
            <p className="supplier-mini-name">{s.nombre}</p>
            <p className="supplier-mini-location">{s.comuna}</p>
            <p className="supplier-mini-rating">
              <Star size={12} fill="currentColor" strokeWidth={0} />
              {s.calificacion} ({s.resenas})
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
