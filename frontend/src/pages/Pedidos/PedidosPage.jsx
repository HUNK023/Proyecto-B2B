import { Check, Truck, Package as PackageIcon } from "lucide-react";
import { useOrdenesComprador } from "../../services/ordenesService";
import { ESTADOS_ORDEN, fechaLarga } from "../../services/selectors";
import "./PedidosPage.css";

const trackingSteps = ["Preparando", "En camino", "Entregado"];

const textoEntrega = (o) =>
  ({
    pendiente: "Esperando que la ferretería confirme",
    preparando: "La ferretería está preparando tu pedido",
    en_camino: "En camino",
    entregada: `Entregado el ${fechaLarga(o.creado_en)}`,
  })[o.estado];

export default function PedidosPage() {
  const deliveries = useOrdenesComprador()
    .filter((o) => o.estado !== "cancelada")
    .map((o) => ({
      id: o.id,
      supplier: o.proveedor.nombre,
      items: o.items.map((i) => (i.cantidad > 1 ? `${i.nombre}, x${i.cantidad}` : i.nombre)).join(" · "),
      currentStep: ESTADOS_ORDEN[o.estado].paso,
      eta: textoEntrega(o),
    }));

  return (
    <div className="pedidos-page">
      <div>
        <h1 className="page-title">Pedidos</h1>
        <p className="page-subtitle">
          Seguimiento de tus entregas en curso y pasadas
        </p>
      </div>

      {deliveries.length === 0 && <p className="ordenes-empty">Todavía no tienes pedidos en seguimiento.</p>}
      <div className="pedidos-list">
        {deliveries.map((d) => (
          <div key={d.id} className="chart-card pedido-card">
            <div className="pedido-card-header">
              <div>
                <p className="pedido-id">{d.id}</p>
                <p className="pedido-supplier">{d.supplier}</p>
              </div>
              <span className="pedido-eta">{d.eta}</span>
            </div>

            <p className="pedido-items">{d.items}</p>

            <div className="tracker">
              {trackingSteps.map((step, i) => {
                const state =
                  i < d.currentStep
                    ? "done"
                    : i === d.currentStep
                    ? "active"
                    : "pending";
                const Icon = i === 0 ? PackageIcon : i === 1 ? Truck : Check;
                return (
                  <div key={step} className={`tracker-step is-${state}`}>
                    <span className="tracker-dot">
                      {state === "done" ? (
                        <Check size={13} strokeWidth={3} />
                      ) : (
                        <Icon size={13} strokeWidth={2.5} />
                      )}
                    </span>
                    <span className="tracker-label">{step}</span>
                    {i < trackingSteps.length - 1 && (
                      <span
                        className={`tracker-line${
                          i < d.currentStep ? " is-done" : ""
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
