import { useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
import StepIndicator from "./StepIndicator";
import Step1Productos from "./Step1Productos";
import Step2Comparar from "./Step2Comparar";
import Step3Resumen from "./Step3Resumen";
import { construirModelo, seleccionEfectiva, itemsIniciales } from "./calc";
import { useDb } from "../../services/useDb";
import "./CotizacionesPage.css";

export default function CotizacionesPage({ onNavigate }) {
  const db = useDb();
  const [step, setStep] = useState(1);
  const [items, setItems] = useState(itemsIniciales);
  const [elegido, setElegido] = useState({}); // elecciones manuales del paso 2

  const modelo = useMemo(() => construirModelo(db, items), [db, items]);
  const selection = useMemo(() => seleccionEfectiva(modelo, elegido), [modelo, elegido]);

  const reset = () => {
    setItems(itemsIniciales);
    setElegido({});
    setStep(1);
  };

  return (
    <div className="cotizacion-page">
      <div className="cotizacion-header">
        <button className="icon-back-btn" onClick={() => setStep((s) => Math.max(1, s - 1))} aria-label="Volver">
          <ArrowLeft size={18} strokeWidth={2} />
        </button>
        <h1 className="cotizacion-title">Nueva cotización multi-proveedor</h1>
      </div>

      <StepIndicator current={step} />

      {step === 1 && (
        <Step1Productos modelo={modelo} items={items} setItems={setItems} onSelectSupplier={() => setStep(2)} />
      )}

      {step === 2 && (
        <Step2Comparar
          modelo={modelo}
          selection={selection}
          setSeleccion={(sku, pid) => setElegido((p) => ({ ...p, [sku]: pid }))}
          onBack={() => setStep(1)}
          onContinue={() => setStep(3)}
        />
      )}

      {step === 3 && (
        <Step3Resumen modelo={modelo} selection={selection} onBack={() => setStep(2)} onNavigate={onNavigate} onReset={reset} />
      )}
    </div>
  );
}
