import { Star, Heart } from "lucide-react";
import ProductImage from "../../components/ProductImage";
import { useCatalogo, useFavoritos, alternarFavorito } from "../../services/catalogoService";
import "./FeaturedProducts.css";

export default function FeaturedProducts({ categoria, onClear }) {
  const catalogo = useCatalogo();
  const favoritos = useFavoritos();
  const esFav = (id) => favoritos.raw.some((f) => f.tipo === "producto" && f.ref_id === id);

  const visibles = (categoria ? catalogo.filter((p) => p.categoria_id === categoria) : catalogo).slice(0, categoria ? 24 : 8);

  return (
    <section>
      <div className="section-header">
        <h3 className="section-title">{categoria ? "Productos de la categoría" : "Productos destacados"}</h3>
        {categoria && <button className="link-btn" onClick={onClear}>Ver todos</button>}
      </div>
      {visibles.length === 0 && <p className="catalog-empty">Aún no hay productos en esta categoría.</p>}
      <div className="product-grid">
        {visibles.map((p) => (
          <div key={p.id} className="product-card">
            <div className="product-card-image">
              <ProductImage name={p.nombre} />
              <button className={`favorite-toggle${esFav(p.id) ? " is-active" : ""}`} onClick={() => alternarFavorito("producto", p.id)} aria-label="Guardar en favoritos">
                <Heart size={14} fill={esFav(p.id) ? "currentColor" : "none"} strokeWidth={esFav(p.id) ? 0 : 2} />
              </button>
            </div>
            <p className="product-card-name">{p.nombre}</p>
            <p className="product-card-price">
              ${p.mejor.precio.toLocaleString("es-CL")}
              {p.ofertas.length > 1 && <span className="product-card-offers"> · {p.ofertas.length} ferreterías</span>}
            </p>
            <p className="product-card-supplier">
              {p.mejor.proveedor.nombre}
              <br />
              {p.mejor.proveedor.comuna}
            </p>
            <p className="product-card-rating">
              <Star size={12} fill="currentColor" strokeWidth={0} />
              {p.mejor.proveedor.calificacion}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
