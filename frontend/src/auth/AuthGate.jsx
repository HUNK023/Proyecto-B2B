import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { iniciarNube } from "../data/nube";
import { cargarPerfil, activarPerfil, activarModoLocal } from "./session";
import LoginPage from "./LoginPage";
import SyncBadge from "./SyncBadge";
import ConsentBanner from "./ConsentBanner";

// Muestra el login hasta que haya una sesión válida (o se elija el modo demostración local).
export default function AuthGate({ children }) {
  const [fase, setFase] = useState("cargando"); // cargando | login | listo
  const [error, setError] = useState(null);

  async function entrar(user) {
    setFase("cargando");
    try {
      const perfil = await cargarPerfil(user);
      await activarPerfil(user, perfil);
      await iniciarNube();
      setError(null);
      setFase("listo");
    } catch (e) {
      console.warn("[auth]", e);
      await supabase.auth.signOut().catch(() => {});
      setError(e.message || "No se pudo iniciar sesión.");
      setFase("login");
    }
  }

  useEffect(() => {
    let vivo = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!vivo) return;
      if (data.session?.user) entrar(data.session.user);
      else setFase("login");
    }).catch(() => vivo && setFase("login"));
    return () => { vivo = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (fase === "cargando") {
    return <div className="auth-cargando">Cargando Abantra…</div>;
  }
  if (fase === "login") {
    return (
      <>
        <LoginPage
          error={error}
          onSesion={entrar}
          onLocal={() => { activarModoLocal(); setFase("listo"); }}
        />
        <ConsentBanner />
      </>
    );
  }
  return (
    <>
      {children}
      <SyncBadge />
      <ConsentBanner />
    </>
  );
}
