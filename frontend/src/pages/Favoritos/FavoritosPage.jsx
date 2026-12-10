import { Heart, Store, Star } from "lucide-react";
import ProductImage from "../../components/ProductImage";
import { useFavoritos, alternarFavorito } from "../../services/catalogoService";
import "../Catalogo/FeaturedProducts.css";
import "../Proveedores/ProveedoresPage.css";
import "./FavoritosPage.css";

export default function FavoritosPage() {
  const { productos, proveedores } = useFavoritos();

  return (
    <div className="favoritos-page">
      <h1 className="page-title">Favoritos</h1>

      <section>
        <h3 className="section-title">Productos guardados</h3>
        {productos.length === 0 ? (
          <p className="favoritos-empty">Aún no guardas productos. Toca el corazón en el catálogo para guardarlos.</p>
        ) : (
          <div className="product-grid">
            {productos.map((p) => (
              <div key={p.id} className="product-card">
                <div className="product-card-image">
                  <ProductImage name={p.nombre} />
                  <button className="favorite-toggle is-active" onClick={() => alternarFavorito("producto", p.id)} aria-label="Quitar de favoritos">
                    <Heart size={14} fill="currentColor" strokeWidth={0} />
                  </button>
                </div>
                <p className="product-card-name">{p.nombre}</p>
                <p className="product-card-price">${p.mejor.precio.toLocaleString("es-CL")}</p>
                <p className="product-card-supplier">{p.mejor.proveedor.nombre}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h3 className="section-title">Proveedores guardados</h3>
        {proveedores.length === 0 ? (
          <p className="favoritos-empty">Aún no guardas proveedores.</p>
        ) : (
          <div className="proveedores-grid">
            {proveedores.map((s) => (
              <div key={s.id} className="chart-card proveedor-card">
                <div className="proveedor-card-top">
                  <span className="supplier-avatar">
                    <Store size={17} strokeWidth={2} />
                  </span>
                  <div>
                    <p className="supplier-name">{s.nombre}</p>
                    <p className="supplier-location">{s.comuna}</p>
                  </div>
                  <button className="favorite-toggle is-active corner" onClick={() => alternarFavorito("proveedor", s.id)} aria-label="Quitar de favoritos">
                    <Heart size={14} fill="currentColor" strokeWidth={0} />
                  </button>
                </div>
                <p className="proveedor-rating">
                  <Star size={12} fill="currentColor" strokeWidth={0} />
                  {s.calificacion}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
