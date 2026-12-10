import { Check } from "lucide-react";
import "./StepIndicator.css";

const steps = [
  { n: 1, label: "Productos" },
  { n: 2, label: "Comparar y seleccionar" },
  { n: 3, label: "Resumen y enviar" },
];

export default function StepIndicator({ current }) {
  return (
    <ol className="step-indicator">
      {steps.map((step, i) => {
        const state =
          step.n < current ? "done" : step.n === current ? "active" : "pending";
        return (
          <li key={step.n} className={`step-item is-${state}`}>
            <span className="step-circle">
              {state === "done" ? <Check size={13} strokeWidth={3} /> : step.n}
            </span>
            <span className="step-label">{step.label}</span>
            {i < steps.length - 1 && <span className="step-line" />}
          </li>
        );
      })}
    </ol>
  );
}
