import type { Metadata } from 'next';
import Link from 'next/link';
import type { IconType } from 'react-icons';
import { FaWhatsapp } from 'react-icons/fa6';
import {
  LuArrowRight,
  LuBookOpen,
  LuBoxes,
  LuCheck,
  LuChevronDown,
  LuCircleMinus,
  LuClock3,
  LuLayoutGrid,
  LuMail,
  LuMessageCircle,
  LuMonitorSmartphone,
  LuPawPrint,
  LuScanLine,
  LuShieldCheck,
  LuShirt,
  LuShoppingBasket,
  LuSparkles,
  LuStore,
  LuWrench,
} from 'react-icons/lu';
import { Captura } from '@/components/landing/Captura';
import { ICONOS_FUNCIONALIDADES } from '@/components/landing/iconos';
import { LandingHeader } from '@/components/landing/LandingHeader';
import { ScrollTimeline } from '@/components/landing/ScrollTimeline';
import { BrandLockup } from '@/components/ui/BrandLockup';
import {
  accesibilidad,
  ahorroTrimestral,
  beneficios,
  capturas,
  comoEmpezar,
  contacto,
  ctaFinal,
  descuentoBienvenida,
  enlaceWhatsApp,
  enlaces,
  formatearPesos,
  funcionalidades,
  funcionesDetalle,
  funcionesSeccion,
  heroe,
  limitaciones,
  navegacion,
  paraQuien,
  pie,
  planes,
  planesSeccion,
  preguntasFrecuentes,
  vistaPrevia,
  type Funcionalidad,
  type FuncionalidadIcono,
} from '@/content/site';
import {
  SITE_DESCRIPTION,
  SITE_LOCALE,
  SITE_NAME,
  SITE_OG_ALT,
  SITE_TITLE,
  SITE_URL,
} from '@/lib/seo';

const CONTENEDOR = 'mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8';
const SECCION = 'scroll-mt-24 py-20 sm:py-28';
const ETIQUETA =
  'inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-orange-800';
const TITULO =
  'mt-5 font-heading text-3xl font-bold tracking-tight text-stone-950 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]';
const PARRAFO = 'mt-4 text-base leading-7 text-stone-600 sm:text-lg sm:leading-8';
const BOTON =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition-all duration-200';
const BOTON_PRIMARIO = `${BOTON} bg-orange-700 text-white shadow-lg shadow-orange-900/15 hover:bg-orange-800 hover:shadow-xl hover:shadow-orange-900/20 active:translate-y-px`;
const BOTON_SECUNDARIO = `${BOTON} border border-stone-300 bg-white/80 text-stone-800 hover:border-stone-400 hover:bg-white`;
const ICONO_CAJA =
  'flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-orange-50 text-orange-700 ring-1 ring-orange-100 sm:h-11 sm:w-11';
const PUNTO =
  'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-700 ring-1 ring-orange-100';

const ICONOS_SENALES: IconType[] = [LuLayoutGrid, LuMonitorSmartphone, LuScanLine];

const ICONOS_RUBROS: Record<string, IconType> = {
  Kioscos: LuStore,
  Almacenes: LuShoppingBasket,
  Ferreterías: LuWrench,
  'Tiendas de ropa': LuShirt,
  Perfumerías: LuSparkles,
  'Pet shops': LuPawPrint,
  Librerías: LuBookOpen,
  'Negocios de barrio': LuStore,
};

const BENTO_KEYS: FuncionalidadIcono[] = [
  'ventas',
  'stock',
  'codigo',
  'estadisticas',
  'productos',
  'equipo',
  'costo',
];

const BENTO_SPANS: Partial<Record<FuncionalidadIcono, string>> = {
  ventas: 'sm:col-span-2',
  estadisticas: 'sm:col-span-2',
};

function VisualVentas() {
  const productos = [
    { nombre: 'Yerba mate 1 kg', detalle: '2 × $3.200', precio: '$6.400' },
    { nombre: 'Azúcar 1 kg', detalle: '1 × $1.850', precio: '$1.850' },
    { nombre: 'Café molido 250 g', detalle: '1 × $4.230', precio: '$4.230' },
  ];

  return (
    <div
      aria-hidden="true"
      className="mt-6 overflow-hidden rounded-2xl border border-stone-200 bg-white"
    >
      <div className="flex items-center justify-between border-b border-stone-100 bg-stone-50/80 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span className="text-[11px] font-semibold text-stone-600">
            Venta de mostrador
          </span>
        </div>
        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
          Cobrada
        </span>
      </div>
      <ul className="divide-y divide-stone-100 px-4">
        {productos.map((producto) => (
          <li
            key={producto.nombre}
            className="flex items-center justify-between gap-3 py-2.5"
          >
            <div className="min-w-0">
              <p className="truncate text-[11px] font-semibold text-stone-800">
                {producto.nombre}
              </p>
              <p className="text-[10px] text-stone-400">{producto.detalle}</p>
            </div>
            <span className="shrink-0 text-[11px] font-semibold tabular-nums text-stone-700">
              {producto.precio}
            </span>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between border-t border-stone-100 bg-stone-50/80 px-4 py-3">
        <span className="text-[11px] font-medium text-stone-500">Total</span>
        <span className="font-heading text-sm font-bold tabular-nums text-stone-950">
          $12.480
        </span>
      </div>
    </div>
  );
}

function VisualStock() {
  const filas = [
    {
      nombre: 'Harina 000',
      stock: '24 u.',
      nivel: 82,
      estado: 'Normal',
      barra: 'bg-emerald-500',
      chip: 'bg-emerald-50 text-emerald-700',
    },
    {
      nombre: 'Aceite 1,5 L',
      stock: '6 u.',
      nivel: 38,
      estado: 'Bajo',
      barra: 'bg-amber-400',
      chip: 'bg-amber-50 text-amber-700',
    },
    {
      nombre: 'Arroz 1 kg',
      stock: '0 u.',
      nivel: 6,
      estado: 'Sin stock',
      barra: 'bg-red-500',
      chip: 'bg-red-50 text-red-600',
    },
  ];

  return (
    <div
      aria-hidden="true"
      className="mt-6 space-y-3 rounded-2xl border border-stone-200 bg-white p-4"
    >
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold text-stone-600">
          Control de stock
        </span>
        <span className="rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-semibold text-orange-700">
          3 alertas
        </span>
      </div>
      {filas.map((fila) => (
        <div key={fila.nombre} className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[11px] font-medium text-stone-700">
              {fila.nombre}
            </span>
            <span
              className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-semibold ${fila.chip}`}
            >
              {fila.estado}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-stone-100">
              <span
                className={`block h-full rounded-full ${fila.barra}`}
                style={{ width: `${fila.nivel}%` }}
              />
            </div>
            <span className="w-9 shrink-0 text-right text-[10px] font-semibold tabular-nums text-stone-500">
              {fila.stock}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

function VisualCodigo() {
  const barras = [
    42, 68, 34, 82, 52, 30, 74, 46, 88, 38, 60, 32, 78, 44, 58, 36, 70, 48,
    64, 40, 76, 50, 34, 62,
  ];

  return (
    <div
      aria-hidden="true"
      className="mt-6 overflow-hidden rounded-2xl border border-stone-200 bg-white"
    >
      <div className="relative flex h-24 items-center justify-center gap-0.75 bg-white px-4">
        {barras.map((alto, indice) => (
          <span
            key={`${alto}-${indice}`}
            className="w-0.75 rounded-full bg-stone-800"
            style={{ height: `${alto}%` }}
          />
        ))}
        <span className="pointer-events-none absolute inset-y-3 left-1/2 w-px -translate-x-1/2 bg-orange-500/80 shadow-[0_0_12px_2px_rgba(194,65,12,0.45)]" />
      </div>
      <div className="flex items-center justify-between border-t border-stone-100 bg-stone-50/80 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <LuCheck aria-hidden="true" size={11} />
          </span>
          <span className="text-[11px] font-semibold text-stone-700">
            Producto encontrado
          </span>
        </div>
        <span className="text-[10px] font-medium tabular-nums text-stone-400">
          779123456789
        </span>
      </div>
    </div>
  );
}

function VisualEstadisticas() {
  const barras = [38, 62, 50, 78, 56, 92, 70];
  const indicadores = [
    { etiqueta: 'Ventas', valor: '$184.500' },
    { etiqueta: 'Ganancia', valor: '$62.300' },
    { etiqueta: 'Ticket', valor: '$8.740' },
  ];

  return (
    <div
      aria-hidden="true"
      className="mt-6 overflow-hidden rounded-2xl border border-stone-200 bg-white"
    >
      <div className="flex items-center justify-between border-b border-stone-100 bg-stone-50/80 px-4 py-2.5">
        <span className="text-[11px] font-semibold text-stone-600">
          Evolución de ventas
        </span>
        <span className="rounded-full bg-stone-200/70 px-2 py-0.5 text-[9px] font-semibold text-stone-600">
          Últimos 30 días
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2 border-b border-stone-100 px-4 py-3">
        {indicadores.map((indicador) => (
          <div key={indicador.etiqueta}>
            <p className="text-[9px] font-medium uppercase tracking-wide text-stone-400">
              {indicador.etiqueta}
            </p>
            <p className="mt-0.5 text-[11px] font-bold tabular-nums text-stone-800">
              {indicador.valor}
            </p>
          </div>
        ))}
      </div>
      <div className="flex h-24 items-end gap-2 px-4 pb-3 pt-4">
        {barras.map((alto, indice) => (
          <span
            key={`${alto}-${indice}`}
            className={`flex-1 rounded-t-md ${
              indice === barras.length - 2
                ? 'bg-linear-to-t from-orange-700 to-amber-400'
                : 'bg-orange-200'
            }`}
            style={{ height: `${alto}%` }}
          />
        ))}
      </div>
    </div>
  );
}

function VisualProductos() {
  const productos = [
    { nombre: 'Yerba mate 1 kg', categoria: 'Almacén', precio: '$3.200' },
    { nombre: 'Café 250 g', categoria: 'Almacén', precio: '$4.230' },
    { nombre: 'Detergente 750 ml', categoria: 'Limpieza', precio: '$2.150' },
  ];

  return (
    <div
      aria-hidden="true"
      className="mt-6 space-y-2 rounded-2xl border border-stone-200 bg-white p-3"
    >
      {productos.map((producto) => (
        <div
          key={producto.nombre}
          className="flex items-center justify-between gap-2 rounded-lg bg-stone-50/70 px-2.5 py-2"
        >
          <div className="min-w-0">
            <p className="truncate text-[10px] font-semibold text-stone-800">
              {producto.nombre}
            </p>
            <p className="text-[9px] text-stone-400">{producto.categoria}</p>
          </div>
          <span className="shrink-0 text-[10px] font-semibold tabular-nums text-stone-600">
            {producto.precio}
          </span>
        </div>
      ))}
    </div>
  );
}

function VisualEquipo() {
  const usuarios = [
    {
      inicial: 'ML',
      nombre: 'María López',
      rol: 'Administradora',
      tono: 'bg-orange-100 text-orange-700',
    },
    {
      inicial: 'JR',
      nombre: 'Juan Ruiz',
      rol: 'Vendedor',
      tono: 'bg-stone-100 text-stone-600',
    },
  ];

  return (
    <div
      aria-hidden="true"
      className="mt-6 space-y-2 rounded-2xl border border-stone-200 bg-white p-3"
    >
      {usuarios.map((usuario) => (
        <div
          key={usuario.nombre}
          className="flex items-center gap-2.5 rounded-lg bg-stone-50/70 px-2.5 py-2"
        >
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${usuario.tono}`}
          >
            {usuario.inicial}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[10px] font-semibold text-stone-800">
              {usuario.nombre}
            </p>
            <p className="text-[9px] text-stone-400">{usuario.rol}</p>
          </div>
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        </div>
      ))}
    </div>
  );
}

function VisualCosto() {
  return (
    <div
      aria-hidden="true"
      className="mt-6 space-y-2 rounded-2xl border border-stone-200 bg-white p-3"
    >
      <div className="flex items-center justify-between rounded-lg bg-stone-50/70 px-2.5 py-2">
        <span className="text-[10px] font-medium text-stone-500">
          Costo por caja
        </span>
        <span className="text-[10px] font-semibold tabular-nums text-stone-800">
          $4.800
        </span>
      </div>
      <div className="flex items-center justify-between rounded-lg bg-stone-50/70 px-2.5 py-2">
        <span className="text-[10px] font-medium text-stone-500">
          Unidades por caja
        </span>
        <span className="text-[10px] font-semibold tabular-nums text-stone-800">
          24
        </span>
      </div>
      <div className="flex items-center justify-between rounded-lg bg-orange-50 px-2.5 py-2 ring-1 ring-orange-100">
        <span className="text-[10px] font-semibold text-orange-800">
          Costo unitario
        </span>
        <span className="text-[11px] font-bold tabular-nums text-orange-900">
          $200
        </span>
      </div>
    </div>
  );
}

function VisualFuncion({ tipo }: { tipo: FuncionalidadIcono }) {
  if (tipo === 'ventas') return <VisualVentas />;
  if (tipo === 'stock') return <VisualStock />;
  if (tipo === 'codigo') return <VisualCodigo />;
  if (tipo === 'estadisticas') return <VisualEstadisticas />;
  if (tipo === 'productos') return <VisualProductos />;
  if (tipo === 'equipo') return <VisualEquipo />;
  if (tipo === 'costo') return <VisualCosto />;
  return null;
}

const itemsBento = BENTO_KEYS.map((clave) =>
  funcionalidades.find((funcionalidad) => funcionalidad.icono === clave),
).filter((funcionalidad): funcionalidad is Funcionalidad => Boolean(funcionalidad));

const pasosFunciones = funcionesDetalle.map((funcionalidad) => ({
  titulo: funcionalidad.titulo,
  texto: funcionalidad.descripcion,
  puntos: funcionalidad.puntos,
  icono: funcionalidad.icono,
  imagen: funcionalidad.captura,
}));

export const metadata: Metadata = {
  title: { absolute: SITE_TITLE },
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: new URL('/', SITE_URL).toString(),
  },
  openGraph: {
    type: 'website',
    locale: SITE_LOCALE,
    url: new URL('/', SITE_URL).toString(),
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: new URL('/opengraph-image', SITE_URL).toString(),
        alt: SITE_OG_ALT,
      },
    ],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: SITE_NAME,
  description: SITE_DESCRIPTION,
  url: SITE_URL.toString(),
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web',
  inLanguage: 'es-AR',
  offers: {
    '@type': 'Offer',
    price: planes[0].precio,
    priceCurrency: 'ARS',
    url: SITE_URL.toString(),
  },
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <main className="landing min-h-screen overflow-x-clip bg-[#fffaf5] pb-20 text-stone-900 sm:pb-0">
        <a href="#contenido" className="saltar-contenido">
          {accesibilidad.saltarContenido}
        </a>

        <LandingHeader />

        <section
          id="contenido"
          tabIndex={-1}
          className="relative isolate overflow-hidden pt-14 pb-20 sm:pt-20 sm:pb-28"
        >
          <div aria-hidden="true" className="fondo-grilla absolute inset-0 -z-10 opacity-70" />
          <div
            aria-hidden="true"
            className="absolute -left-32 top-8 -z-10 h-72 w-72 rounded-full bg-orange-200/40 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="absolute -right-24 top-44 -z-10 h-80 w-80 rounded-full bg-amber-200/40 blur-3xl"
          />

          <div
            className={`${CONTENEDOR} grid items-center gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16`}
          >
            <div className="max-w-2xl">
              <span className={ETIQUETA}>
                <span className="h-1.5 w-1.5 rounded-full bg-orange-600" />
                {heroe.etiqueta}
              </span>
              <h1 className="mt-6 font-heading text-4xl font-bold leading-[1.08] tracking-tight text-stone-950 sm:text-5xl lg:text-6xl">
                {heroe.titulo}{' '}
                <span className="relative inline-block text-orange-700">
                  {heroe.tituloDestacado}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-1 h-2 rounded-full bg-orange-200/70 sm:-bottom-1.5 sm:h-3"
                  />
                </span>
              </h1>
              <p className="mt-6 max-w-prose text-lg leading-8 text-stone-600">
                {heroe.descripcion}
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href={enlaces.whatsappProbar}
                  target="_blank"
                  rel="noreferrer"
                  className={BOTON_PRIMARIO}
                >
                  {heroe.ctaPrincipal}
                  <LuArrowRight aria-hidden="true" size={16} />
                </a>
                <a href={enlaces.funciones} className={BOTON_SECUNDARIO}>
                  {heroe.ctaSecundario}
                </a>
              </div>

              <p className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700">
                <LuCheck aria-hidden="true" size={16} />
                {heroe.nota}
              </p>

              <ul className="mt-7 flex flex-wrap gap-2">
                {heroe.senales.map((senal, indice) => {
                  const Icono = ICONOS_SENALES[indice] ?? LuCheck;
                  return (
                    <li
                      key={senal}
                      className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white/70 px-3.5 py-2 text-xs font-semibold text-stone-700 sm:text-sm"
                    >
                      <Icono aria-hidden="true" className="text-orange-700" size={16} />
                      {senal}
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="relative mx-auto w-full max-w-xl pb-14 sm:pb-16">
              <div
                aria-hidden="true"
                className="absolute inset-6 -z-10 rounded-[2.5rem] bg-linear-to-br from-orange-200/60 via-white to-amber-100/70 blur-2xl"
              />
              <div className="relative rounded-4xl border border-stone-200/80 bg-white/70 p-2 sombra-elevada backdrop-blur">
                <Captura
                  {...capturas.heroEscritorio}
                  marco="navegador"
                  prioridad
                  textoNoDisponible={capturas.noDisponible}
                  className="w-full"
                />
              </div>
              <div className="absolute -bottom-2 -left-3 w-28 -rotate-6 sm:-left-8 sm:w-36">
                <Captura
                  {...capturas.heroCelular}
                  marco="telefono"
                  textoNoDisponible={capturas.noDisponible}
                />
              </div>
              <div className="absolute -right-2 top-6 hidden items-center gap-2 rounded-full border border-stone-200 bg-white/95 px-3 py-2 text-xs font-semibold text-stone-700 shadow-lg sm:flex">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                {vistaPrevia.estado}
              </div>
            </div>
          </div>
        </section>

        <section id={funcionesSeccion.id} className={`${SECCION} bg-[#faf7f2]`}>
          <div className={CONTENEDOR}>
            <div className="max-w-2xl">
              <p className={ETIQUETA}>{funcionesSeccion.etiqueta}</p>
              <h2 className={TITULO}>{funcionesSeccion.titulo}</h2>
              <p className={PARRAFO}>{funcionesSeccion.descripcion}</p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {itemsBento.map((funcionalidad) => {
                const Icono = ICONOS_FUNCIONALIDADES[funcionalidad.icono];
                return (
                  <article
                    key={funcionalidad.titulo}
                    className={`revelar group flex flex-col rounded-3xl border border-stone-200/80 bg-white p-6 sombra-suave transition-all duration-200 hover:-translate-y-1 hover:border-orange-200 hover:shadow-xl hover:shadow-stone-900/10 ${
                      BENTO_SPANS[funcionalidad.icono] ?? ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={ICONO_CAJA}>
                        <Icono aria-hidden="true" size={20} />
                      </span>
                      <h3 className="min-w-0 font-heading text-lg font-semibold leading-snug text-stone-950">
                        {funcionalidad.titulo}
                      </h3>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-stone-600">
                      {funcionalidad.descripcion}
                    </p>
                    <VisualFuncion tipo={funcionalidad.icono} />
                  </article>
                );
              })}
            </div>

            <div className="mt-20 sm:mt-24">
              <ScrollTimeline
                pasos={pasosFunciones}
                textoNoDisponible={capturas.noDisponible}
              />
            </div>
          </div>
        </section>

        <section id={enlaces.beneficios.slice(1)} className={`${SECCION} bg-[#fffaf5]`}>
          <div className={CONTENEDOR}>
            <div className="max-w-2xl">
              <p className={ETIQUETA}>{beneficios.etiqueta}</p>
              <h2 className={TITULO}>{beneficios.titulo}</h2>
              <p className={PARRAFO}>{beneficios.descripcion}</p>
            </div>

            <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {beneficios.items.map((beneficio, indice) => (
                <li
                  key={beneficio}
                  className="revelar flex flex-col gap-4 border-t border-stone-200 pt-5"
                >
                  <span className="font-heading text-4xl font-bold text-orange-700/25">
                    {String(indice + 1).padStart(2, '0')}
                  </span>
                  <p className="text-sm leading-6 text-stone-700">{beneficio}</p>
                </li>
              ))}
            </ul>

            <div className="mt-12 overflow-hidden rounded-3xl bg-stone-950 p-8 text-white sm:p-12 lg:flex lg:items-center lg:justify-between lg:gap-12">
              <div className="max-w-2xl">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-orange-300 ring-1 ring-white/10">
                  <LuClock3 aria-hidden="true" size={24} />
                </span>
                <h3 className="mt-6 font-heading text-2xl font-semibold tracking-tight">
                  {beneficios.panel.titulo}
                </h3>
                <p className="mt-3 text-base leading-7 text-stone-300">
                  {beneficios.panel.descripcion}
                </p>
              </div>
              <div className="mt-8 flex max-w-sm items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-5 lg:mt-0">
                <LuShieldCheck
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-emerald-400"
                  size={20}
                />
                <p className="text-sm leading-6 text-stone-300">
                  {beneficios.panel.nota}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id={comoEmpezar.id} className={`${SECCION} bg-[#faf7f2]`}>
          <div className={CONTENEDOR}>
            <div className="max-w-2xl">
              <p className={ETIQUETA}>{comoEmpezar.etiqueta}</p>
              <h2 className={TITULO}>{comoEmpezar.titulo}</h2>
              <p className={PARRAFO}>{comoEmpezar.descripcion}</p>
            </div>

            <ol className="relative mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
              <span
                aria-hidden="true"
                className="absolute left-6 top-8 h-[calc(100%-4rem)] w-px bg-linear-to-b from-orange-300 to-stone-200 md:left-[12%] md:right-[12%] md:top-6 md:h-px md:w-auto md:bg-linear-to-r"
              />
              {comoEmpezar.pasos.map((paso, indice) => (
                <li key={paso.titulo} className="revelar relative flex gap-5 md:block">
                  <span className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-4 border-[#faf7f2] bg-orange-700 font-heading text-sm font-bold text-white shadow-lg shadow-orange-900/20 md:mx-auto">
                    {String(indice + 1).padStart(2, '0')}
                  </span>
                  <div className="md:mt-6 md:text-center">
                    <h3 className="font-heading text-lg font-semibold text-stone-950">
                      {paso.titulo}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-stone-600">
                      {paso.descripcion}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id={paraQuien.id} className={`${SECCION} bg-[#fffaf5]`}>
          <div className={CONTENEDOR}>
            <div className="mx-auto max-w-2xl text-center">
              <p className={ETIQUETA}>{paraQuien.etiqueta}</p>
              <h2 className={TITULO}>{paraQuien.titulo}</h2>
              <p className={`${PARRAFO} mx-auto max-w-prose`}>{paraQuien.descripcion}</p>
            </div>

            <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {paraQuien.rubros.map((rubro) => {
                const Icono = ICONOS_RUBROS[rubro] ?? LuStore;
                return (
                  <li
                    key={rubro}
                    className="revelar flex flex-col items-center gap-3 rounded-2xl border border-stone-200 bg-white px-4 py-5 text-center transition-colors duration-200 hover:border-orange-200 hover:bg-orange-50/40"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-orange-50 text-orange-700 ring-1 ring-orange-100">
                      <Icono aria-hidden="true" size={20} />
                    </span>
                    <span className="text-sm font-semibold text-stone-800">{rubro}</span>
                  </li>
                );
              })}
            </ul>

            <p className="mx-auto mt-8 max-w-2xl text-center text-sm leading-6 text-stone-600">
              {paraQuien.nota}
            </p>
          </div>
        </section>

        <section id={limitaciones.id} className={`${SECCION} bg-[#faf7f2]`}>
          <div className={CONTENEDOR}>
            <div className="max-w-2xl">
              <p className={ETIQUETA}>{limitaciones.etiqueta}</p>
              <h2 className={TITULO}>{limitaciones.titulo}</h2>
              <p className={PARRAFO}>{limitaciones.descripcion}</p>
            </div>

            <ul className="mt-10 grid gap-3 sm:grid-cols-2">
              {limitaciones.items.map((item) => (
                <li
                  key={item}
                  className="revelar flex items-start gap-3 rounded-2xl border border-stone-200 bg-white/70 p-5 text-sm leading-6 text-stone-600"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-stone-100 text-stone-500">
                    <LuCircleMinus aria-hidden="true" size={14} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id={planesSeccion.id} className={`${SECCION} bg-[#fffaf5]`}>
          <div className={CONTENEDOR}>
            <div className="mx-auto max-w-2xl text-center">
              <p className={ETIQUETA}>{planesSeccion.etiqueta}</p>
              <h2 className={TITULO}>{planesSeccion.titulo}</h2>
              <p className={`${PARRAFO} mx-auto max-w-prose`}>
                {planesSeccion.descripcion}
              </p>
            </div>
            <article className="revelar relative mx-auto mt-8 max-w-4xl overflow-hidden rounded-3xl border border-orange-300 bg-linear-to-br from-orange-50 via-amber-50 to-orange-100 p-6 shadow-lg shadow-orange-900/10 sm:p-8">
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-orange-600 via-amber-500 to-orange-400"
              />
              <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div className="max-w-xl">
                  <span className="inline-flex items-center gap-2 rounded-full bg-orange-700 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-white">
                    <LuSparkles aria-hidden="true" size={13} />
                    {planesSeccion.promocion.etiqueta}
                  </span>
                  <h3 className="mt-4 font-heading text-2xl font-bold tracking-tight text-stone-950 sm:text-3xl">
                    {planesSeccion.promocion.titulo}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-stone-600">
                    {planesSeccion.promocion.descripcion}
                  </p>
                  <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                    {planesSeccion.promocion.beneficios.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-sm leading-6 text-stone-700"
                      >
                        <span className={PUNTO}>
                          <LuCheck aria-hidden="true" size={12} />
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="lg:max-w-xs">
                  <div className="rounded-2xl border border-orange-200 bg-white/80 p-5">
                    <p className="font-heading text-sm font-semibold text-orange-800">
                      {planesSeccion.promocion.bienvenidaTitulo}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-stone-700">
                      {planesSeccion.promocion.bienvenida}{' '}
                      <span className="font-semibold text-stone-950">
                        {formatearPesos(descuentoBienvenida.precio)}
                      </span>{' '}
                      en lugar de {formatearPesos(planes[0].precio)}.
                    </p>
                    <p className="mt-2 text-xs leading-5 text-stone-500">
                      {planesSeccion.promocion.detalleBienvenida}{' '}
                      {formatearPesos(planes[1].precio)}.
                    </p>
                  </div>
                  <a
                    href={enlaceWhatsApp(planesSeccion.promocion.mensaje)}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-orange-700 px-6 text-sm font-semibold text-white shadow-lg shadow-orange-900/15 transition-all duration-200 hover:bg-orange-800"
                  >
                    {planesSeccion.promocion.cta}
                    <LuArrowRight aria-hidden="true" size={16} />
                  </a>
                </div>
              </div>
            </article>

            <div className="mx-auto mt-8 grid max-w-4xl gap-5 md:grid-cols-2">
              {planes.map((plan) => {
                const destacado = plan.destacado;
                return (
                  <article
                    key={plan.id}
                    className={`revelar relative flex flex-col overflow-hidden rounded-3xl border p-6 sm:p-8 ${
                      destacado
                        ? 'border-orange-300 bg-orange-50/50 ring-1 ring-orange-200 sombra-acento'
                        : 'border-stone-200 bg-white sombra-suave'
                    }`}
                  >
                    {destacado && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-orange-600 via-amber-500 to-orange-400"
                      />
                    )}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-heading text-xl font-semibold text-stone-950">
                          {plan.nombre}
                        </h3>
                        <p className="mt-1 text-sm text-stone-600">{plan.subtitulo}</p>
                      </div>
                      {destacado && plan.badge && (
                        <span className="rounded-full bg-stone-950 px-3 py-1 text-[11px] font-semibold text-white">
                          {plan.badge}
                        </span>
                      )}
                    </div>

                    {destacado && (
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-orange-700 px-3 py-1 text-xs font-semibold text-white">
                          {`${planesSeccion.ahorroEtiqueta} ${ahorroTrimestral.porcentaje}%`}
                        </span>
                        <span className="text-xs font-semibold text-orange-800">
                          {planesSeccion.descuentoVigencia}
                        </span>
                      </div>
                    )}

                    <p className="mt-6 font-heading text-4xl font-bold tracking-tight text-stone-950">
                      {formatearPesos(plan.precio)}
                      <span className="ml-2 text-sm font-medium text-stone-500">
                        {plan.sufijoPrecio}
                      </span>
                    </p>

                    {plan.id === 'mensual' && (
                      <p className="mt-2 text-sm font-semibold text-orange-800">
                        {`Primer pago post-prueba: ${formatearPesos(
                          descuentoBienvenida.precio,
                        )} (10% off)`}
                      </p>
                    )}

                    {destacado && (
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold text-orange-800">
                        <span>
                          {`${planesSeccion.equivalentePrefijo} ${formatearPesos(
                            ahorroTrimestral.equivalenteMensual,
                          )} ${planesSeccion.equivalenteSufijo}`}
                        </span>
                        <span>
                          {`${planesSeccion.ahorroPesosPrefijo} ${formatearPesos(
                            ahorroTrimestral.monto,
                          )} ${planesSeccion.ahorroPesosSufijo}`}
                        </span>
                      </div>
                    )}

                    <p className="mt-4 text-sm leading-6 text-stone-600">
                      {plan.descripcion}
                    </p>

                    <div className="mt-auto pt-6">
                      <a
                        href={enlaceWhatsApp(plan.mensaje)}
                        target="_blank"
                        rel="noreferrer"
                        className={`inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition-all duration-200 ${
                          destacado
                            ? 'bg-orange-700 text-white shadow-lg shadow-orange-900/15 hover:bg-orange-800'
                            : 'border border-stone-300 bg-white text-stone-800 hover:border-stone-400 hover:bg-stone-50'
                        }`}
                      >
                        {plan.cta}
                        <LuArrowRight aria-hidden="true" size={16} />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
              <div className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-8">
                <h3 className="font-heading text-lg font-semibold text-stone-950">
                  {planesSeccion.incluyeTitulo}
                </h3>
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {planesSeccion.incluye.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm leading-6 text-stone-600"
                    >
                      <span className={PUNTO}>
                        <LuCheck aria-hidden="true" size={12} />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-3xl border border-stone-200 bg-[#faf7f2] p-6 sm:p-8">
                <h3 className="font-heading text-lg font-semibold text-stone-950">
                  {planesSeccion.condicionesTitulo}
                </h3>
                <ul className="mt-5 grid gap-3">
                  {planesSeccion.condiciones.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm leading-6 text-stone-600"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-600" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <p className="mt-6 text-center text-sm leading-6 text-stone-600">
              {planesSeccion.nota}
            </p>
          </div>
        </section>

        <section id={preguntasFrecuentes.id} className={`${SECCION} bg-[#faf7f2]`}>
          <div className={CONTENEDOR}>
            <div className="mx-auto max-w-2xl text-center">
              <p className={ETIQUETA}>{preguntasFrecuentes.etiqueta}</p>
              <h2 className={TITULO}>{preguntasFrecuentes.titulo}</h2>
              <p className={`${PARRAFO} mx-auto max-w-prose`}>
                {preguntasFrecuentes.descripcion}
              </p>
            </div>

            <div className="mt-10 grid gap-3 md:grid-cols-2 md:items-start">
              {[
                { id: 'inicio', items: preguntasFrecuentes.items.slice(0, 8) },
                { id: 'pagos', items: preguntasFrecuentes.items.slice(8) },
              ].map((columna) => (
                <div key={columna.id} className="grid gap-3">
                  {columna.items.map((item) => (
                    <details
                      key={item.pregunta}
                      className="group revelar rounded-2xl border border-stone-200 bg-white px-5 py-1 transition-colors duration-200 open:border-orange-200 open:bg-orange-50/30"
                    >
                      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 text-left text-sm font-semibold text-stone-900 marker:content-none [&::-webkit-details-marker]:hidden">
                        <span>{item.pregunta}</span>
                        <LuChevronDown
                          aria-hidden="true"
                          className="shrink-0 text-stone-500 transition-transform duration-200 group-open:rotate-180 group-open:text-orange-700"
                          size={17}
                        />
                      </summary>
                      <p className="pb-4 pr-2 text-sm leading-6 text-stone-600">
                        {item.respuesta}
                      </p>
                    </details>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-[#fffaf5] pb-20 sm:pb-28">
          <div className={CONTENEDOR}>
            <div className="relative overflow-hidden rounded-4xl bg-orange-700 px-6 py-16 text-center text-white sm:px-12 sm:py-20">
              <div aria-hidden="true" className="fondo-puntos absolute inset-0 opacity-60" />
              <div
                aria-hidden="true"
                className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-amber-400/30 blur-2xl"
              />
              <div className="relative mx-auto max-w-2xl">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-white ring-1 ring-white/20">
                  <LuBoxes aria-hidden="true" size={24} />
                </span>
                <h2 className="mt-6 font-heading text-3xl font-bold tracking-tight sm:text-4xl">
                  {ctaFinal.titulo}
                </h2>
                <p className="mt-4 text-base leading-7 text-orange-50/90">
                  {ctaFinal.descripcion}
                </p>
                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <a
                    href={enlaces.whatsappProbar}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-orange-800 shadow-lg shadow-orange-950/20 transition-all duration-200 hover:bg-orange-50"
                  >
                    {ctaFinal.boton}
                    <LuArrowRight aria-hidden="true" size={16} />
                  </a>
                  <a
                    href={enlaces.email}
                    className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/30 px-5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-white/10"
                  >
                    {ctaFinal.secundario}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <footer className="border-t border-stone-200 bg-[#faf7f2]">
          <div
            className={`${CONTENEDOR} grid gap-10 py-14 md:grid-cols-[1.4fr_0.8fr_0.8fr_0.9fr]`}
          >
            <div>
              <BrandLockup size="sm" tone="warm" />
              <p className="mt-4 max-w-xs text-sm leading-6 text-stone-600">
                {pie.descripcion}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-stone-500">
                Secciones
              </p>
              <ul className="mt-4 grid gap-2">
                {navegacion.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className="inline-flex min-h-9 items-center text-sm text-stone-600 transition-colors duration-200 hover:text-orange-800"
                    >
                      {item.etiqueta}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-stone-500">
                {pie.etiquetaLegal}
              </p>
              <ul className="mt-4 grid gap-2">
                <li>
                  <a
                    href={enlaces.terminos}
                    className="inline-flex min-h-9 items-center text-sm text-stone-600 transition-colors duration-200 hover:text-orange-800"
                  >
                    {pie.terminos}
                  </a>
                </li>
                <li>
                  <a
                    href={enlaces.privacidad}
                    className="inline-flex min-h-9 items-center text-sm text-stone-600 transition-colors duration-200 hover:text-orange-800"
                  >
                    {pie.privacidad}
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-stone-500">
                Contacto
              </p>
              <ul className="mt-4 grid gap-2">
                <li>
                  <a
                    href={enlaces.whatsappConsulta}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-9 items-center gap-2 text-sm text-stone-600 transition-colors duration-200 hover:text-orange-800"
                  >
                    <LuMessageCircle aria-hidden="true" size={16} />
                    {contacto.etiquetaWhatsapp}
                  </a>
                </li>
                <li>
                  <a
                    href={enlaces.email}
                    className="inline-flex min-h-9 items-center gap-2 text-sm text-stone-600 transition-colors duration-200 hover:text-orange-800"
                  >
                    <LuMail aria-hidden="true" size={16} />
                    {contacto.email}
                  </a>
                </li>
                <li>
                  <Link
                    href={enlaces.login}
                    className="inline-flex min-h-9 items-center text-sm font-semibold text-orange-800 transition-colors duration-200 hover:text-orange-900"
                  >
                    {pie.ingresar}
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-stone-200">
            <p className="mx-auto w-full max-w-6xl px-4 py-6 text-sm text-stone-500 sm:px-6 lg:px-8">
              {pie.copyright(new Date().getFullYear())}
            </p>
          </div>
        </footer>

        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200 bg-[#fffaf5]/95 px-4 pb-[calc(env(safe-area-inset-bottom)+0.5rem)] pt-2 backdrop-blur sm:hidden">
          <a
            href={enlaces.whatsappProbar}
            target="_blank"
            rel="noreferrer"
            className={`${BOTON_PRIMARIO} w-full px-4`}
          >
            {pie.mobileCta}
            <LuArrowRight aria-hidden="true" size={16} />
          </a>
        </div>

        <a
          href={enlaces.whatsappConsulta}
          target="_blank"
          rel="noreferrer"
          aria-label={contacto.ariaWhatsapp}
          className="fixed bottom-24 right-4 z-50 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#25d366] text-white shadow-lg shadow-emerald-950/25 ring-1 ring-black/5 transition-transform duration-200 hover:scale-105 hover:bg-[#1ebe57] active:scale-95 focus-visible:outline-offset-4 sm:bottom-6 sm:right-6"
        >
          <FaWhatsapp aria-hidden="true" size={30} />
        </a>
      </main>
    </>
  );
}
