import { useEffect, useState } from "react";
import { analyticsConfigurado, consentimiento, guardarConsentimiento, iniciarAnalytics } from "../lib/analytics";
import "./auth.css";

// Pide permiso para medir el uso con Google Analytics (solo aparece si hay un ID configurado).
export default function ConsentBanner() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!analyticsConfigurado()) return;
    const c = consentimiento();
    if (c === "si") iniciarAnalytics();
    else if (c === null) setVisible(true);
  }, []);
  if (!visible) return null;
  const elegir = (v) => { guardarConsentimiento(v); setVisible(false); };
  return (
    <div className="consent">
      <span>Usamos Google Analytics para medir el uso de la plataforma y mejorarla. ¿Lo permites?</span>
      <div>
        <button className="consent-no" onClick={() => elegir("no")}>No, gracias</button>
        <button className="consent-si" onClick={() => elegir("si")}>Permitir</button>
      </div>
    </div>
  );
}
