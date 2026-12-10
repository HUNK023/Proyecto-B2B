import { useEffect, useState } from "react";
import { Cloud, CloudOff, RefreshCw, FlaskConical } from "lucide-react";
import { estadoNube, suscribirEstado } from "../data/nube";
import { usuario } from "./session";
import "./auth.css";

export default function SyncBadge() {
  const [e, setE] = useState(estadoNube());
  useEffect(() => suscribirEstado(setE), []);

  let Icon = Cloud, texto = "Guardado en la nube", clase = "ok";
  if (usuario.modo === "local") { Icon = FlaskConical; texto = "Modo demostración (local)"; clase = "local"; }
  else if (e.fase === "guardando") { Icon = RefreshCw; texto = "Guardando…"; clase = "work"; }
  else if (e.fase === "error") { Icon = CloudOff; texto = "Sin conexión: cambios sin guardar"; clase = "err"; }

  return (
    <div className={`sync-badge ${clase}`} title={e.error ?? texto}>
      <Icon size={14} strokeWidth={2.2} /> {texto}
    </div>
  );
}
