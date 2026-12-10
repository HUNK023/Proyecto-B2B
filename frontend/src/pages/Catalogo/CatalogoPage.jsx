import { useState } from "react";
import HeroBanner from "./HeroBanner";
import CategoryGrid from "./CategoryGrid";
import FeaturedProducts from "./FeaturedProducts";
import FeaturedSuppliers from "./FeaturedSuppliers";
import "./CatalogoPage.css";

export default function CatalogoPage() {
  const [categoria, setCategoria] = useState(null); // null = todas

  return (
    <div className="catalogo-page">
      <HeroBanner />
      <CategoryGrid active={categoria} onSelect={(id) => setCategoria((c) => (c === id ? null : id))} />
      <FeaturedProducts categoria={categoria} onClear={() => setCategoria(null)} />
      <FeaturedSuppliers />
    </div>
  );
}
