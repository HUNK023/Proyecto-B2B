import { Search, Clock, MapPin } from "lucide-react";
import "./HeroBanner.css";

export default function HeroBanner() {
  return (
    <div className="hero-banner">
      <div className="hero-banner-content">
        <h1>Todo lo que tu negocio necesita, al mejor precio</h1>
        <p>Compara, cotiza y compra a ferreterías pymes de todo Chile</p>
        <button className="primary-btn">Encontrar catálogo</button>
      </div>

      <div className="hero-values">
        <div className="hero-value">
          <span className="hero-value-icon">
            <Search size={17} strokeWidth={2} />
          </span>
          <div>
            <p className="hero-value-title">Cotiza y compara</p>
            <p className="hero-value-desc">
              Recibe varias cotizaciones de ferreterías pymes
            </p>
          </div>
        </div>
        <div className="hero-value">
          <span className="hero-value-icon">
            <Clock size={17} strokeWidth={2} />
          </span>
          <div>
            <p className="hero-value-title">Ahorra tiempo</p>
            <p className="hero-value-desc">Todo en un solo lugar, sin llamadas</p>
          </div>
        </div>
        <div className="hero-value">
          <span className="hero-value-icon">
            <MapPin size={17} strokeWidth={2} />
          </span>
          <div>
            <p className="hero-value-title">Apoya pymes locales</p>
            <p className="hero-value-desc">
              Compras apoyan a pymes de la región
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
