import { money } from "./format";

const ESTADOS = {
  vigente: { label: "Vigente", cls: "is-vigente" },
  aceptada: { label: "Aceptada", cls: "is-aceptada" },
  rechazada: { label: "Rechazada", cls: "is-rechazada" },
  reemplazada: { label: "Reemplazada", cls: "is-reemplazada" },
};

export default function OfferCard({ version, esComprador, onAceptar, onRechazar }) {
  if (!version) return null;
  const estado = ESTADOS[version.estado];
  return (
    <div className="offer-card">
      <div className="offer-card-top">
        <span className="offer-card-title">Oferta · Versión {version.version}</span>
        <span className={`offer-badge ${estado.cls}`}>{estado.label}</span>
      </div>
      <table className="offer-table">
        <tbody>
          {version.items.map((i) => (
            <tr key={i.producto_id}>
              <td>{i.cantidad} × {i.nombre}</td>
              <td className="offer-num">{money(i.precio_unitario)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td>Total</td>
            <td className="offer-num">{money(version.total)}</td>
          </tr>
        </tfoot>
      </table>
      <p className="offer-note">Precio registrado y no editable. Cualquier cambio genera una nueva versión.</p>
      {esComprador && version.estado === "vigente" && (
        <div className="offer-actions">
          <button className="ghost-btn" onClick={onRechazar}>Rechazar</button>
          <button className="primary-btn" onClick={onAceptar}>Aceptar oferta</button>
        </div>
      )}
    </div>
  );
}
