import { useState } from "react";
import { Wrench, ShoppingBag, Store, Loader2 } from "lucide-react";
import { supabase } from "../lib/supabase";
import "./auth.css";

const DEMO_EMAIL = "demo@abantra.cl";
const DEMO_PASS = "abantra-demo-2026";

export default function LoginPage({ error, onSesion, onLocal }) {
  const [modo, setModo] = useState("entrar"); // entrar | registro
  const [email, setEmail] = useState("");
  const [clave, setClave] = useState("");
  const [nombre, setNombre] = useState("");
  const [empresa, setEmpresa] = useState("");
  const [rol, setRol] = useState("comprador");
  const [msg, setMsg] = useState(null);
  const [ocupado, setOcupado] = useState(false);

  const traducir = (m = "") => {
    if (/invalid login/i.test(m)) return "Correo o contraseña incorrectos.";
    if (/already registered|already been registered/i.test(m)) return "Ese correo ya tiene una cuenta. Prueba con «Entrar».";
    if (/password/i.test(m) && /6/.test(m)) return "La contraseña debe tener al menos 6 caracteres.";
    if (/rate limit/i.test(m)) return "Demasiados intentos. Espera un momento e inténtalo de nuevo.";
    if (/email not confirmed/i.test(m)) return "Falta confirmar el correo. (En Supabase: Authentication → Sign In / Providers → Email → desactiva «Confirm email».)";
    if (/failed to fetch|network/i.test(m)) return "No hay conexión con el servidor.";
    return m;
  };

  async function ingresar(correo, pass) {
    setOcupado(true); setMsg(null);
    const { data, error: err } = await supabase.auth.signInWithPassword({ email: correo, password: pass });
    setOcupado(false);
    if (err) return setMsg(traducir(err.message));
    onSesion(data.user);
  }

  async function enviar(e) {
    e.preventDefault();
    if (modo === "entrar") return ingresar(email.trim(), clave);
    if (!nombre.trim()) return setMsg("Escribe tu nombre.");
    if (!empresa.trim()) return setMsg("Escribe el nombre de tu empresa.");
    setOcupado(true); setMsg(null);
    const { data, error: err } = await supabase.auth.signUp({
      email: email.trim(), password: clave,
      options: { data: { rol, nombre: nombre.trim(), empresa: empresa.trim() } },
    });
    setOcupado(false);
    if (err) return setMsg(traducir(err.message));
    if (!data.session) return setMsg("Cuenta creada. Revisa tu correo para confirmarla y luego entra.");
    onSesion(data.user);
  }

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="login-brand">
          <span className="login-mark"><Wrench size={22} strokeWidth={2.2} /></span>
          <div>
            <h1>Abantra</h1>
            <p>Cotiza y vende entre ferreterías pyme</p>
          </div>
        </div>

        <div className="login-tabs">
          <button className={modo === "entrar" ? "on" : ""} onClick={() => { setModo("entrar"); setMsg(null); }}>Entrar</button>
          <button className={modo === "registro" ? "on" : ""} onClick={() => { setModo("registro"); setMsg(null); }}>Crear cuenta</button>
        </div>

        <form onSubmit={enviar} className="login-form">
          {modo === "registro" && (
            <>
              <div className="login-roles">
                <button type="button" className={rol === "comprador" ? "on" : ""} onClick={() => setRol("comprador")}>
                  <ShoppingBag size={18} /> Quiero comprar
                </button>
                <button type="button" className={rol === "proveedor" ? "on" : ""} onClick={() => setRol("proveedor")}>
                  <Store size={18} /> Quiero vender
                </button>
              </div>
              <label>Tu nombre<input value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="name" /></label>
              <label>Empresa o ferretería<input value={empresa} onChange={(e) => setEmpresa(e.target.value)} autoComplete="organization" /></label>
            </>
          )}
          <label>Correo<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
          <label>Contraseña<input type="password" required minLength={6} value={clave} onChange={(e) => setClave(e.target.value)} autoComplete={modo === "entrar" ? "current-password" : "new-password"} /></label>

          {(msg || error) && <div className="login-error">{msg || error}</div>}

          <button className="login-primary" disabled={ocupado}>
            {ocupado ? <Loader2 size={16} className="spin" /> : modo === "entrar" ? "Entrar" : "Crear cuenta"}
          </button>
        </form>

        <div className="login-sep"><span>o</span></div>
        <button className="login-sec" disabled={ocupado} onClick={() => ingresar(DEMO_EMAIL, DEMO_PASS)}>
          Entrar con la cuenta de demostración
        </button>
        <button className="login-link" onClick={onLocal}>Continuar sin conexión (modo demostración local)</button>
      </div>
    </div>
  );
}
