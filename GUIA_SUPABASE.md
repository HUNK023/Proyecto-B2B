# Abantra · Guía para conectar Supabase (paso a paso)

## 1. Preparar Supabase (una sola vez, ~10 min)
Proyecto: https://supabase.com/dashboard/project/aweoyklajlzhcqsbivfi

1. **SQL Editor → New query**: pega TODO el contenido de `supabase/01_schema.sql` → **Run**. (Crea tablas, reglas de seguridad y el registro automático de usuarios.)
2. Otra query nueva: pega `supabase/02_datos.sql` → **Run**. (Carga 12 ferreterías, 8 compradores, 56 productos del catálogo, ofertas, cotizaciones, órdenes y chats de ejemplo.) Ambos scripts se pueden volver a ejecutar sin problema.
3. **Authentication → Sign In / Providers → Email**: desactiva **Confirm email** (así quien se registre en la demo entra de inmediato).
4. **Authentication → Users → Add user → Create new user**:
   - Email: `demo@abantra.cl`
   - Password: `abantra-demo-2026`
   - Marca **Auto Confirm User**.
   (Esa cuenta queda como Juan Pérez + Ferretería San Pedro, con datos ya cargados. El botón «Entrar con la cuenta de demostración» usa estos datos.)

## 2. Probar en tu Codespace
```
npm install
npm run dev
```
Abre el puerto 5173. Deberías ver la pantalla de login. Prueba:
- «Entrar con la cuenta de demostración».
- «Crear cuenta» → eres comprador o proveedor nuevo, con tu propia empresa.
- Abre dos ventanas (una como comprador, otra como proveedor): al enviar una cotización, la otra se actualiza sola (tiempo real).
- Abajo a la izquierda ves «Guardado en la nube». Si algo falla dice «Sin conexión» (revisa la consola del navegador).

## 3. Google Analytics (opcional)
Crea una propiedad GA4 → copia el ID `G-XXXXXXXXXX` → ponlo en `src/lib/config.js` (GA_ID) o como variable `VITE_GA_ID`. Aparece un aviso de consentimiento y se registran vistas de pantalla y los eventos `cotizacion_enviada`, `oferta_aceptada`, `oferta_rechazada`.

## 4. Publicar
**Netlify:** New site → Import from Git (repo) → ya trae `netlify.toml`. Sin configurar nada más.
**GitHub Pages (como antes):** `VITE_BASE=/Proyecto-B2B/ npm run build` y publica `dist`.

## Seguridad
- La clave `sb_publishable_…` es pública por diseño; la seguridad la dan las reglas RLS del esquema (cada usuario solo ve sus cotizaciones, órdenes y chats).
- Nunca pegues en el código la clave `service_role` ni la contraseña de la base.
- Supabase gratis pausa el proyecto tras 1 semana sin uso: entra al panel el día antes del 17 de diciembre.
