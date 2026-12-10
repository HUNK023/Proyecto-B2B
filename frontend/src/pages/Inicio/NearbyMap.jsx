import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useProveedores } from "../../services/catalogoService";
import "./NearbyMap.css";

// Ícono personalizado en naranja (evita el problema clásico de los íconos
// por defecto de Leaflet no cargando con bundlers como Vite).
const pinIcon = new L.DivIcon({
  className: "map-pin",
  html: `<span class="map-pin-dot"></span>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

// Centro de referencia: Santiago Centro
const mapCenter = [-33.4489, -70.6693];

export default function NearbyMap() {
  const nearbyBusinesses = useProveedores();
  return (
    <section>
      <div className="section-header">
        <h3 className="section-title">Negocios cerca de ti</h3>
        <button className="link-btn">Ver todo</button>
      </div>
      <div className="map-card">
        <MapContainer
          center={mapCenter}
          zoom={13}
          scrollWheelZoom={false}
          className="map-container"
        >
          <TileLayer
            attribution='Tiles &copy; Esri &mdash; Source: Esri, HERE, Garmin, FAO, NOAA, USGS'
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}"
          />
          {nearbyBusinesses.map((b) => (
            <Marker key={b.id} position={[b.lat, b.lng]} icon={pinIcon}>
              <Popup>
                <strong>{b.nombre}</strong>
                <br />
                {b.categoria} · {b.comuna}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </section>
  );
}
