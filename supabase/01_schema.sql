-- =====================================================================
-- ABANTRA · Esquema de base de datos para Supabase (Postgres)
-- Pasos: Supabase → SQL Editor → New query → pegar este archivo → Run.
-- Se puede ejecutar más de una vez sin problemas (usa "if not exists" / "or replace").
-- Los datos de ejemplo van en el archivo 02_datos.sql (se ejecuta DESPUÉS).
-- =====================================================================

-- ---------- Tablas (mismos nombres y campos que la base simulada del prototipo) ----------
create table if not exists public.categorias (
  id text primary key,
  nombre text not null
);

create table if not exists public.catalogo (
  id text primary key,                       -- sku
  nombre text not null,
  categoria_id text,
  unidad text,
  tendencia numeric default 0,
  creado_en timestamptz not null default now()
);

create table if not exists public.proveedores (
  id text primary key,
  nombre text not null,
  comuna text,
  region text default 'Región Metropolitana',
  categoria text,
  rut text,
  verificado boolean not null default false,
  cumplimiento integer default 90,
  respuesta_min integer default 60,
  calificacion numeric default 0,
  resenas integer default 0,
  entrega text,
  descripcion text,
  lat double precision,
  lng double precision,
  contacto jsonb not null default '{}'::jsonb
);

create table if not exists public.compradores (
  id text primary key,
  nombre text not null,
  empresa text,
  contacto jsonb not null default '{}'::jsonb
);

create table if not exists public.productos (          -- oferta de UNA ferretería para un sku
  id text primary key,
  sku text not null,
  proveedor_id text not null,
  precio bigint not null,
  stock integer not null default 0,
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);

create table if not exists public.favoritos (
  id text primary key,
  comprador_id text not null,
  tipo text not null check (tipo in ('producto', 'proveedor')),
  ref_id text not null
);

create table if not exists public.cotizaciones (
  id text primary key,
  comprador_id text not null,
  proveedor_id text not null,
  items_solicitados jsonb not null default '[]'::jsonb,
  entrega jsonb not null default '{}'::jsonb,
  estado text not null,
  creado_en timestamptz not null default now()
);

create table if not exists public.versiones_cotizacion (
  id text primary key,
  cotizacion_id text not null,
  version integer not null,
  items jsonb not null default '[]'::jsonb,
  total bigint not null default 0,
  estado text not null,
  creado_en timestamptz not null default now()
);

create table if not exists public.ordenes (
  id text primary key,
  cotizacion_id text,
  comprador_id text not null,
  proveedor_id text not null,
  items jsonb not null default '[]'::jsonb,
  total bigint not null default 0,
  estado text not null,
  creado_en timestamptz not null default now()
);

create table if not exists public.conversaciones (
  id text primary key,
  tipo text not null,                         -- consulta | pedido
  visibilidad text not null default 'privada', -- privada | publica
  comprador_id text not null,
  proveedor_id text not null,
  referencia jsonb,
  cotizacion_id text,
  orden_id text,
  creado_en timestamptz not null default now()
);

create table if not exists public.mensajes (
  id text primary key,
  conversacion_id text not null,
  autor_rol text not null,
  tipo text not null default 'texto',         -- texto | oferta | sistema
  texto text,
  version_id text,
  leido jsonb not null default '{"comprador": false, "proveedor": false}'::jsonb,
  creado_en timestamptz not null default now()
);

create table if not exists public.registro_auditoria (  -- solo se agrega, nunca se edita
  id text primary key,
  conversacion_id text,
  proveedor_id text,
  actor_rol text not null,
  accion text not null,
  detalle text,
  creado_en timestamptz not null default now()
);

-- Cada usuario del login queda asociado a un comprador y/o a un proveedor
create table if not exists public.perfiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text,
  nombre text,
  rol text not null default 'comprador',      -- rol con el que entra primero
  comprador_id text,
  proveedor_id text
);

create index if not exists idx_productos_sku on public.productos (sku);
create index if not exists idx_productos_prov on public.productos (proveedor_id);
create index if not exists idx_cot_comprador on public.cotizaciones (comprador_id);
create index if not exists idx_cot_proveedor on public.cotizaciones (proveedor_id);
create index if not exists idx_ord_comprador on public.ordenes (comprador_id);
create index if not exists idx_ord_proveedor on public.ordenes (proveedor_id);
create index if not exists idx_msg_conv on public.mensajes (conversacion_id);
create index if not exists idx_ver_cot on public.versiones_cotizacion (cotizacion_id);

-- ---------- Funciones de apoyo para las reglas de seguridad ----------
create or replace function public.mi_comprador() returns text
language sql stable security definer set search_path = public as
$$ select comprador_id from public.perfiles where user_id = auth.uid() $$;

create or replace function public.mi_proveedor() returns text
language sql stable security definer set search_path = public as
$$ select proveedor_id from public.perfiles where user_id = auth.uid() $$;

create or replace function public.participa_cot(cot text) returns boolean
language sql stable security definer set search_path = public as
$$ select exists (
     select 1 from public.cotizaciones c
     where c.id = cot and (c.comprador_id = public.mi_comprador() or c.proveedor_id = public.mi_proveedor())
   ) $$;

create or replace function public.participa_conv(cv text) returns boolean
language sql stable security definer set search_path = public as
$$ select exists (
     select 1 from public.conversaciones c
     where c.id = cv and (c.comprador_id = public.mi_comprador() or c.proveedor_id = public.mi_proveedor())
   ) $$;

create or replace function public.ve_conv(cv text) returns boolean
language sql stable security definer set search_path = public as
$$ select exists (
     select 1 from public.conversaciones c
     where c.id = cv and (c.visibilidad = 'publica'
                          or c.comprador_id = public.mi_comprador()
                          or c.proveedor_id = public.mi_proveedor())
   ) $$;

-- ---------- Seguridad por fila (RLS): cada empresa ve y modifica solo lo suyo ----------
alter table public.categorias            enable row level security;
alter table public.catalogo              enable row level security;
alter table public.proveedores           enable row level security;
alter table public.compradores           enable row level security;
alter table public.productos             enable row level security;
alter table public.favoritos             enable row level security;
alter table public.cotizaciones          enable row level security;
alter table public.versiones_cotizacion  enable row level security;
alter table public.ordenes               enable row level security;
alter table public.conversaciones        enable row level security;
alter table public.mensajes              enable row level security;
alter table public.registro_auditoria    enable row level security;
alter table public.perfiles              enable row level security;

-- Datos públicos de la plataforma: los ve cualquier usuario con sesión iniciada
drop policy if exists "leer categorias" on public.categorias;
create policy "leer categorias" on public.categorias for select to authenticated using (true);
drop policy if exists "leer catalogo" on public.catalogo;
create policy "leer catalogo" on public.catalogo for select to authenticated using (true);
drop policy if exists "leer proveedores" on public.proveedores;
create policy "leer proveedores" on public.proveedores for select to authenticated using (true);
drop policy if exists "leer compradores" on public.compradores;
create policy "leer compradores" on public.compradores for select to authenticated using (true);
drop policy if exists "leer productos" on public.productos;
create policy "leer productos" on public.productos for select to authenticated using (true);

-- Solo un proveedor puede agregar productos al catálogo y editar sus ofertas
drop policy if exists "proveedor agrega al catalogo" on public.catalogo;
create policy "proveedor agrega al catalogo" on public.catalogo for insert to authenticated
  with check (public.mi_proveedor() is not null);
drop policy if exists "proveedor edita catalogo" on public.catalogo;
create policy "proveedor edita catalogo" on public.catalogo for update to authenticated
  using (public.mi_proveedor() is not null) with check (public.mi_proveedor() is not null);

drop policy if exists "proveedor crea sus productos" on public.productos;
create policy "proveedor crea sus productos" on public.productos for insert to authenticated
  with check (proveedor_id = public.mi_proveedor());
drop policy if exists "proveedor edita sus productos" on public.productos;
create policy "proveedor edita sus productos" on public.productos for update to authenticated
  using (proveedor_id = public.mi_proveedor()) with check (proveedor_id = public.mi_proveedor());
drop policy if exists "proveedor borra sus productos" on public.productos;
create policy "proveedor borra sus productos" on public.productos for delete to authenticated
  using (proveedor_id = public.mi_proveedor());

drop policy if exists "proveedor edita su perfil" on public.proveedores;
create policy "proveedor edita su perfil" on public.proveedores for update to authenticated
  using (id = public.mi_proveedor()) with check (id = public.mi_proveedor());
drop policy if exists "comprador edita su perfil" on public.compradores;
create policy "comprador edita su perfil" on public.compradores for update to authenticated
  using (id = public.mi_comprador()) with check (id = public.mi_comprador());

-- Favoritos: solo los propios
drop policy if exists "favoritos propios" on public.favoritos;
create policy "favoritos propios" on public.favoritos for all to authenticated
  using (comprador_id = public.mi_comprador()) with check (comprador_id = public.mi_comprador());

-- Cotizaciones y órdenes: solo el comprador y el proveedor involucrados
drop policy if exists "cotizaciones participantes" on public.cotizaciones;
create policy "cotizaciones participantes" on public.cotizaciones for all to authenticated
  using (comprador_id = public.mi_comprador() or proveedor_id = public.mi_proveedor())
  with check (comprador_id = public.mi_comprador() or proveedor_id = public.mi_proveedor());

drop policy if exists "versiones participantes" on public.versiones_cotizacion;
create policy "versiones participantes" on public.versiones_cotizacion for all to authenticated
  using (public.participa_cot(cotizacion_id)) with check (public.participa_cot(cotizacion_id));

drop policy if exists "ordenes participantes" on public.ordenes;
create policy "ordenes participantes" on public.ordenes for all to authenticated
  using (comprador_id = public.mi_comprador() or proveedor_id = public.mi_proveedor())
  with check (comprador_id = public.mi_comprador() or proveedor_id = public.mi_proveedor());

-- Conversaciones: privadas entre las dos partes; las consultas públicas las puede leer cualquiera
drop policy if exists "conversaciones leer" on public.conversaciones;
create policy "conversaciones leer" on public.conversaciones for select to authenticated
  using (visibilidad = 'publica' or comprador_id = public.mi_comprador() or proveedor_id = public.mi_proveedor());
drop policy if exists "conversaciones crear" on public.conversaciones;
create policy "conversaciones crear" on public.conversaciones for insert to authenticated
  with check (comprador_id = public.mi_comprador() or proveedor_id = public.mi_proveedor());
drop policy if exists "conversaciones editar" on public.conversaciones;
create policy "conversaciones editar" on public.conversaciones for update to authenticated
  using (comprador_id = public.mi_comprador() or proveedor_id = public.mi_proveedor())
  with check (comprador_id = public.mi_comprador() or proveedor_id = public.mi_proveedor());

drop policy if exists "mensajes leer" on public.mensajes;
create policy "mensajes leer" on public.mensajes for select to authenticated
  using (public.ve_conv(conversacion_id));
drop policy if exists "mensajes escribir" on public.mensajes;
create policy "mensajes escribir" on public.mensajes for insert to authenticated
  with check (public.participa_conv(conversacion_id));
drop policy if exists "mensajes marcar leidos" on public.mensajes;
create policy "mensajes marcar leidos" on public.mensajes for update to authenticated
  using (public.participa_conv(conversacion_id)) with check (public.participa_conv(conversacion_id));

-- Registro de auditoría: se puede agregar y leer lo propio, pero nunca editar ni borrar
drop policy if exists "auditoria leer" on public.registro_auditoria;
create policy "auditoria leer" on public.registro_auditoria for select to authenticated
  using (proveedor_id = public.mi_proveedor() or (conversacion_id is not null and public.participa_conv(conversacion_id)));
drop policy if exists "auditoria agregar" on public.registro_auditoria;
create policy "auditoria agregar" on public.registro_auditoria for insert to authenticated
  with check (actor_rol in ('comprador', 'proveedor', 'sistema'));

-- Perfil de cada usuario: solo el suyo
drop policy if exists "perfil propio" on public.perfiles;
create policy "perfil propio" on public.perfiles for select to authenticated using (user_id = auth.uid());

-- ---------- Permisos de la API (solo usuarios con sesión; el público anónimo no entra) ----------
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant execute on all functions in schema public to authenticated;

-- ---------- Al crear una cuenta, se crea su empresa y su perfil automáticamente ----------
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as
$$
declare
  v_rol text := coalesce(new.raw_user_meta_data ->> 'rol', 'comprador');
  v_nombre text := coalesce(nullif(new.raw_user_meta_data ->> 'nombre', ''), split_part(new.email, '@', 1));
  v_empresa text := coalesce(nullif(new.raw_user_meta_data ->> 'empresa', ''), v_nombre);
  v_corto text := substr(replace(new.id::text, '-', ''), 1, 8);
begin
  -- Cuenta de demostración: entra como Juan Pérez (comprador) y también como Ferretería San Pedro (proveedor)
  if lower(new.email) = 'demo@abantra.cl' then
    insert into public.perfiles (user_id, email, nombre, rol, comprador_id, proveedor_id)
    values (new.id, new.email, 'Cuenta de demostración', 'comprador', 'c-juan', 'p-san-pedro')
    on conflict (user_id) do nothing;
    return new;
  end if;

  if v_rol = 'proveedor' then
    insert into public.proveedores (id, nombre, comuna, categoria, verificado, descripcion, entrega, lat, lng, contacto)
    values ('p-' || v_corto, v_empresa, 'Santiago Centro', 'Herramientas', false,
            'Nuevo proveedor en la plataforma.', 'Entrega 24-48 hrs', -33.4489, -70.6693,
            jsonb_build_object('email', new.email));
    insert into public.perfiles (user_id, email, nombre, rol, proveedor_id)
    values (new.id, new.email, v_nombre, 'proveedor', 'p-' || v_corto)
    on conflict (user_id) do nothing;
  else
    insert into public.compradores (id, nombre, empresa, contacto)
    values ('c-' || v_corto, v_nombre, v_empresa, jsonb_build_object('email', new.email));
    insert into public.perfiles (user_id, email, nombre, rol, comprador_id)
    values (new.id, new.email, v_nombre, 'comprador', 'c-' || v_corto)
    on conflict (user_id) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Tiempo real: la otra pantalla se actualiza sola ----------
do $$
declare t text;
begin
  foreach t in array array['productos','cotizaciones','versiones_cotizacion','ordenes','conversaciones','mensajes','registro_auditoria','favoritos','proveedores','catalogo']
  loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception when duplicate_object then null;
    end;
  end loop;
end $$;
