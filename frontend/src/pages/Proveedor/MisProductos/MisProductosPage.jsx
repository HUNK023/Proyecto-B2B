import { useState } from "react";
import { Plus, Pencil } from "lucide-react";
import ProductFormModal from "./ProductFormModal";
import { useMisProductos, alternarActivo } from "../../../services/catalogoService";
import "../../Ordenes/OrdenesPage.css";
import "../../Cotizaciones/Step1Productos.css";
import "./MisProductosPage.css";

export default function MisProductosPage() {
  const products = useMisProductos();
  const [modal, setModal] = useState(null); // null | "nuevo" | fila a editar

  return (
    <div className="mis-productos-page">
      <div className="section-header">
        <div>
          <h1 className="page-title">Mis productos</h1>
          <p className="page-subtitle">Administra el catálogo que ofreces a tus compradores</p>
        </div>
        <button className="primary-btn mis-productos-add" onClick={() => setModal("nuevo")}>
          <Plus size={15} strokeWidth={2.5} />
          Agregar producto
        </button>
      </div>

      <div className="chart-card">
        <table className="simple-table">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Estado</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.base.nombre}</td>
                <td>${p.precio.toLocaleString("es-CL")}</td>
                <td className={p.stock === 0 ? "stock-empty" : undefined}>{p.stock === 0 ? "Sin stock" : p.stock}</td>
                <td>
                  <button className={`toggle-pill${p.activo ? " is-on" : ""}`} onClick={() => alternarActivo(p.id)}>
                    <span className="toggle-pill-dot" />
                    {p.activo ? "Activo" : "Inactivo"}
                  </button>
                </td>
                <td>
                  <button className="ghost-btn small" onClick={() => setModal(p)}>
                    <Pencil size={13} strokeWidth={2} />
                    Editar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {products.length === 0 && <p className="ordenes-empty">Aún no tienes productos. Agrega el primero.</p>}
      </div>

      {modal && <ProductFormModal producto={modal === "nuevo" ? null : modal} onClose={() => setModal(null)} />}
    </div>
  );
}
