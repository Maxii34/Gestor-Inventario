'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, useReducedMotion } from 'motion/react';
import {
  LuArrowUpRight,
  LuArrowUpDown,
  LuBanknote,
  LuCalendarDays,
  LuCircleDollarSign,
  LuFolder,
  LuPackage,
  LuPlus,
  LuShoppingCart,
  LuTriangleAlert,
  LuUsers,
} from 'react-icons/lu';
import {
  Badge,
  Button,
  Card,
  HelpTooltip,
  PageHeader,
  Table,
  type TableColumn,
} from '@/components';
import IndicadorActualizacion from '@/components/IndicadorActualizacion';
import { useRecaudacion } from '@/components/estadisticas';
import { useAuth } from '@/context/AuthContext';
import { useSuscripcion } from '@/context/SuscripcionContext';
import { useAutoRefresh } from '@/hooks/useAutoRefresh';
import { ApiError } from '@/lib/api/client';
import { mismoContenido } from '@/lib/comparar';
import { MODULO_CLIENTES, MOSTRAR_MONTO_PROPIO } from '@/lib/config';
import { getDatosDashboard } from '@/services/dashboard.service';
import { obtenerMisVentas, type MisVentas } from '@/services/estadisticas.service';
import { listarVentas, type BackendVenta } from '@/services/ventas.service';
import type {
  DatosDashboard,
  EstadoStockBajo,
  EstadoVentaReciente,
  VentaReciente,
} from '@/types/dashboard';

const VENTA_TONO: Record<EstadoVentaReciente, 'success' | 'warning' | 'danger'> = {
  Pagada: 'success',
  Pendiente: 'warning',
  Cancelada: 'danger',
  Rechazada: 'danger',
};

const VENTA_BADGE_BORDE: Record<EstadoVentaReciente, string> = {
  Pagada: 'border-green-200',
  Pendiente: 'border-yellow-200',
  Cancelada: 'border-red-200',
  Rechazada: 'border-red-200',
};

const STOCK_TONO: Record<EstadoStockBajo, 'danger' | 'warning'> = {
  Crítico: 'danger',
  Bajo: 'warning',
};

const STOCK_BADGE_BORDE: Record<EstadoStockBajo, string> = {
  Crítico: 'border-red-200',
  Bajo: 'border-yellow-200',
};

const VENTAS_COLUMNAS: TableColumn<VentaReciente>[] = [
  {
    key: 'venta',
    header: '# Venta',
    render: (row) => (
      <span className="font-semibold whitespace-nowrap text-zinc-900">{row.venta}</span>
    ),
  },
  {
    key: 'producto',
    header: '# Producto',
    render: (row) => (
      <span className="block max-w-55 truncate font-medium text-zinc-900" title={row.producto}>
        {row.producto}
      </span>
    ),
  },
  {
    key: 'fecha',
    header: '# Fecha y hora',
    render: (row) => (
      <span className="whitespace-nowrap text-zinc-600 tabular-nums">{row.fecha}</span>
    ),
  },
  {
    key: 'total',
    header: '# Total',
    align: 'right',
    render: (row) => (
      <span className="font-semibold whitespace-nowrap text-zinc-900 tabular-nums">
        {row.total}
      </span>
    ),
  },
  {
    key: 'estado',
    header: '# Estado',
    render: (row) => (
      <Badge tone={VENTA_TONO[row.estado]} className={`border ${VENTA_BADGE_BORDE[row.estado]}`}>
        {row.estado}
      </Badge>
    ),
  },
];

const ACCIONES_RAPIDAS = [
  {
    etiqueta: 'Nueva venta',
    descripcion: 'Registrar una operación',
    icono: LuShoppingCart,
    href: '/ventas/nueva',
    tono: 'bg-emerald-50 text-emerald-700',
  },
  {
    etiqueta: 'Agregar producto',
    descripcion: 'Actualizar el catálogo',
    icono: LuPlus,
    href: '/productos',
    tono: 'bg-sky-50 text-sky-700',
  },
  {
    etiqueta: 'Agregar categoría',
    descripcion: 'Organizar el catálogo',
    icono: LuFolder,
    href: '/categorias',
    tono: 'bg-fuchsia-50 text-fuchsia-700',
  },
  {
    etiqueta: 'Control de stock',
    descripcion: 'Registrar entradas, salidas y ajustes',
    icono: LuArrowUpDown,
    href: '/movimientos',
    tono: 'bg-violet-50 text-violet-700',
  },
  {
    etiqueta: 'Nuevo cliente',
    descripcion: 'Guardar datos de un cliente',
    icono: LuUsers,
    href: '/clientes',
    tono: 'bg-amber-50 text-amber-700',
  },
];

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      <div className="h-52 animate-pulse rounded-2xl bg-zinc-200 motion-reduce:animate-none" />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-24 animate-pulse rounded-xl border border-zinc-200 bg-white motion-reduce:animate-none sm:h-28"
          >
          </div>
        ))}
      </div>
      <div className="h-80 animate-pulse rounded-xl border border-zinc-200 bg-white motion-reduce:animate-none" />
      <span className="sr-only">Cargando datos del dashboard…</span>
    </div>
  );
}

function formatCurrency(value: number | string): string {
  const amount = typeof value === 'string' ? Number(value) : value;
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(Number.isFinite(amount) ? amount : 0);
}

function formatDashboardDate(date: Date): string {
  return new Intl.DateTimeFormat('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

function formatRevenuePeriod(date: string): string {
  if (!date) return 'Período seleccionado';
  const parsedDate = new Date(`${date}T12:00:00`);
  if (Number.isNaN(parsedDate.getTime())) return date;
  return new Intl.DateTimeFormat('es-AR', { month: 'long', year: 'numeric' }).format(parsedDate);
}

function formatVentaDate(date: string): string {
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return date;
  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(parsedDate);
}

function VendedorDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const { soloLectura, motivoSoloLectura } = useSuscripcion();
  const [misVentas, setMisVentas] = useState<MisVentas | null>(null);
  const [misVentasLoading, setMisVentasLoading] = useState(true);
  const [misVentasError, setMisVentasError] = useState<string | null>(null);
  const [ventas, setVentas] = useState<BackendVenta[]>([]);
  const [ventasLoading, setVentasLoading] = useState(true);
  const [ventasError, setVentasError] = useState<string | null>(null);

  const cargarMisVentas = useCallback(async (): Promise<void> => {
    setMisVentasLoading(true);
    setMisVentasError(null);
    try {
      setMisVentas(await obtenerMisVentas('hoy'));
    } catch (error) {
      setMisVentas(null);
      setMisVentasError(
        error instanceof ApiError
          ? error.message
          : 'No pudimos cargar tus ventas de hoy. Inténtalo nuevamente.',
      );
    } finally {
      setMisVentasLoading(false);
    }
  }, []);

  const cargarUltimasVentas = useCallback(async (): Promise<void> => {
    setVentasLoading(true);
    setVentasError(null);
    try {
      const resultado = await listarVentas({ page: 1, limit: 5 });
      setVentas(resultado.ventas);
    } catch (error) {
      setVentas([]);
      setVentasError(
        error instanceof ApiError
          ? error.message
          : 'No pudimos cargar tus últimas ventas. Inténtalo nuevamente.',
      );
    } finally {
      setVentasLoading(false);
    }
  }, []);

  useEffect(() => {
    void cargarMisVentas();
    void cargarUltimasVentas();
  }, [cargarMisVentas, cargarUltimasVentas]);

  const columnas: TableColumn<BackendVenta>[] = [
    {
      key: 'venta',
      header: 'Venta',
      render: (venta) => <span className="font-semibold">#{venta.id}</span>,
    },
    {
      key: 'fecha',
      header: 'Fecha',
      render: (venta) => formatVentaDate(venta.fecha),
    },
    {
      key: 'unidades',
      header: 'Unidades',
      align: 'center',
      render: (venta) =>
        venta.detalles?.reduce((total, detalle) => total + detalle.cantidad, 0) ?? 0,
    },
    ...(MOSTRAR_MONTO_PROPIO
      ? [
          {
            key: 'total',
            header: 'Total',
            align: 'right' as const,
            render: (venta: BackendVenta) => formatCurrency(venta.total),
          },
        ]
      : []),
  ];

  return (
    <>
      <PageHeader
        title={`Hola, ${user?.nombre.trim().split(/\s+/)[0] || 'bienvenido'}`}
        description={formatDashboardDate(new Date())}
        actions={
          <Button
            type="button"
            onClick={() => router.push('/ventas/nueva')}
            disabled={soloLectura}
            title={soloLectura ? motivoSoloLectura : undefined}
          >
            <LuBanknote aria-hidden="true" size={16} />
            Nueva venta
          </Button>
        }
      />

      <div className="space-y-6">
        <section aria-label="Mis ventas de hoy">
          <Card title="Mis ventas de hoy" className="border-zinc-200/80 shadow-sm">
            {misVentasLoading ? (
              <div className="grid grid-cols-2 gap-3" aria-label="Cargando tus ventas de hoy">
                <div className="h-16 animate-pulse rounded-lg bg-zinc-100" />
                <div className="h-16 animate-pulse rounded-lg bg-zinc-100" />
                {MOSTRAR_MONTO_PROPIO && (
                  <div className="col-span-2 h-16 animate-pulse rounded-lg bg-zinc-100 sm:col-span-1" />
                )}
              </div>
            ) : misVentasError ? (
              <div>
                <p role="alert" className="text-sm text-red-700">{misVentasError}</p>
                <Button type="button" className="mt-3" onClick={() => void cargarMisVentas()}>
                  Reintentar
                </Button>
              </div>
            ) : misVentas ? (
              <>
                <div
                  className={`grid grid-cols-2 gap-3 ${
                    MOSTRAR_MONTO_PROPIO ? 'sm:grid-cols-3' : ''
                  }`}
                >
                  <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-4">
                    <p className="text-sm text-zinc-600">Cantidad de ventas</p>
                    <p className="mt-1 text-2xl font-semibold tabular-nums">
                      {misVentas.cantidadVentas.toLocaleString('es-AR')}
                    </p>
                  </div>
                  <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-4">
                    <p className="text-sm text-zinc-600">Unidades vendidas</p>
                    <p className="mt-1 text-2xl font-semibold tabular-nums">
                      {misVentas.unidadesVendidas.toLocaleString('es-AR')}
                    </p>
                  </div>
                  {MOSTRAR_MONTO_PROPIO && (
                    <div className="col-span-2 rounded-lg border border-zinc-200 bg-zinc-50 p-4 sm:col-span-1">
                      <p className="text-sm text-zinc-600">Monto vendido</p>
                      <p className="mt-1 text-2xl font-semibold tabular-nums">
                        {formatCurrency(misVentas.totalVendido)}
                      </p>
                    </div>
                  )}
                </div>
                {misVentas.cantidadVentas === 0 && (
                  <p className="mt-4 text-sm text-zinc-500">
                    Todavía no registraste ventas hoy.
                  </p>
                )}
              </>
            ) : null}
          </Card>
        </section>

        <section aria-label="Mis últimas ventas">
          <Card title="Mis últimas 5 ventas" className="border-zinc-200/80 shadow-sm">
            {ventasLoading ? (
              <div className="flex flex-col gap-2" aria-label="Cargando tus últimas ventas">
                {[0, 1, 2].map((item) => (
                  <div key={item} className="h-12 animate-pulse rounded-lg bg-zinc-100" />
                ))}
              </div>
            ) : ventasError ? (
              <div>
                <p role="alert" className="text-sm text-red-700">{ventasError}</p>
                <Button type="button" className="mt-3" onClick={() => void cargarUltimasVentas()}>
                  Reintentar
                </Button>
              </div>
            ) : (
              <Table
                columns={columnas}
                data={ventas}
                getRowKey={(venta) => venta.id}
                emptyMessage="Todavía no registraste ventas."
              />
            )}
          </Card>
        </section>
      </div>
    </>
  );
}

function AdminDashboardPage() {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const { user } = useAuth();
  const { soloLectura, motivoSoloLectura } = useSuscripcion();
  const recaudacion = useRecaudacion();
  const { refrescar: refrescarRecaudacion } = recaudacion;
  const [datos, setDatos] = useState<DatosDashboard | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(
    async (opciones?: { silencioso?: boolean }): Promise<void> => {
      const silencioso = opciones?.silencioso ?? false;
      if (!silencioso) {
        setIsLoading(true);
        setError(null);
      }
      try {
        const resultado = await getDatosDashboard();
        setDatos((anterior) =>
          mismoContenido(anterior, resultado) ? anterior : resultado,
        );
        setError(null);
      } catch (err) {
        if (silencioso) throw err;
        setError(
          err instanceof ApiError
            ? err.message
            : 'No pudimos cargar los datos del dashboard. Inténtalo nuevamente.',
        );
      } finally {
        if (!silencioso) setIsLoading(false);
      }
    },
    [],
  );

  const cargarParaRefresco = useCallback(async (): Promise<void> => {
    await Promise.all([
      cargar({ silencioso: true }),
      refrescarRecaudacion(),
    ]);
  }, [cargar, refrescarRecaudacion]);

  const {
    ultimaActualizacion,
    actualizando,
    hayError,
    refrescar,
  } = useAutoRefresh(cargarParaRefresco, { intervaloMs: 30000 });

  useEffect(() => {
    async function cargarInicial(): Promise<void> {
      await cargar();
    }
    void cargarInicial();
  }, [cargar]);

  function animacionEntrada(retrasoSegundos: number) {
    if (reduceMotion) return {};
    return {
      initial: { opacity: 0, y: 10 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.4, delay: retrasoSegundos, ease: 'easeOut' as const },
    };
  }

  function animacionHover() {
    if (reduceMotion) return {};
    return { whileHover: { y: -2 } };
  }

  function animacionPresion() {
    if (reduceMotion) return {};
    return { whileTap: { scale: 0.98 } };
  }

  return (
    <>
      <PageHeader
        title={`Hola, ${user?.nombre.trim().split(/\s+/)[0] || 'bienvenido'}`}
        description={formatDashboardDate(new Date())}
        actions={
          <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:justify-end sm:gap-3">
            <IndicadorActualizacion
              ultimaActualizacion={ultimaActualizacion}
              actualizando={actualizando}
              hayError={hayError}
              refrescar={refrescar}
            />
            <Button
              type="button"
              onClick={() => router.push('/ventas/nueva')}
              disabled={soloLectura}
              title={soloLectura ? motivoSoloLectura : undefined}
            >
              <LuBanknote aria-hidden="true" size={16} />
              Nueva venta
            </Button>
          </div>
        }
      />

      {isLoading && !datos && <DashboardSkeleton />}

      {!isLoading && error && !datos && (
        <Card
          title="No pudimos cargar los datos del dashboard"
          className="border-red-200 shadow-sm"
        >
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600">
              <LuTriangleAlert aria-hidden="true" size={18} />
            </span>
            <p className="pt-1.5 text-sm text-zinc-600">{error}</p>
          </div>
          <div className="mt-4">
            <Button type="button" onClick={() => void cargar()}>
              Reintentar
            </Button>
          </div>
        </Card>
      )}

      {datos && error && (
        <p role="status" className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          No se pudo actualizar el resumen. Se mantienen los últimos datos cargados.
        </p>
      )}

      {datos && (
        <div className="space-y-6">
          <section aria-label="Ingresos del período">
            <motion.div {...animacionEntrada(0)}>
              <div className="relative overflow-hidden rounded-2xl bg-zinc-950 p-6 text-white shadow-sm sm:p-8">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-20 -top-32 h-72 w-72 rounded-full bg-emerald-400/15 blur-3xl"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 right-1/3 h-40 w-40 rounded-full bg-sky-400/10 blur-3xl"
                />
                <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-end">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-medium text-zinc-300">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-emerald-300">
                        <LuCircleDollarSign aria-hidden="true" size={18} />
                      </span>
                      Recaudación del período
                      <HelpTooltip text="Importe total recaudado en el período seleccionado; el rango se muestra debajo del importe." />
                    </div>
                    <div aria-live="polite" className="mt-5">
                      {recaudacion.isLoading ? (
                        <div
                          className="h-11 w-52 animate-pulse rounded-lg bg-white/10"
                          aria-label="Cargando recaudación"
                        />
                      ) : recaudacion.error ? (
                        <p role="alert" className="max-w-lg text-sm text-red-200">
                          No se pudo cargar la recaudación: {recaudacion.error}
                        </p>
                      ) : recaudacion.datos ? (
                        <p className="text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl">
                          {formatCurrency(recaudacion.datos.totalRecaudado)}
                        </p>
                      ) : (
                        <p className="text-lg text-zinc-300">Sin datos para mostrar</p>
                      )}
                    </div>
                    <p className="mt-2 flex items-center gap-1.5 text-sm text-zinc-400">
                      <LuCalendarDays aria-hidden="true" size={15} />
                      {recaudacion.datos
                        ? formatRevenuePeriod(recaudacion.datos.desde)
                        : 'Las ventas registradas en el período seleccionado'}
                    </p>
                  </div>
                  <Link
                    href="/ventas"
                    className="inline-flex w-fit items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    Ver ventas
                    <LuArrowUpRight aria-hidden="true" size={16} />
                  </Link>
                </div>
              </div>
            </motion.div>
          </section>

          <section
            aria-label="Indicadores del negocio"
            className={`grid grid-cols-2 gap-2 sm:grid-cols-2 sm:gap-3 ${
              MODULO_CLIENTES ? 'xl:grid-cols-3' : 'xl:grid-cols-2'
            }`}
          >
            {[
              {
                titulo: 'Ventas registradas',
                valor: datos.resumen.totalVentas,
                detalle: 'en todo el período',
                ayuda: 'Cantidad total de ventas registradas, sin importar su estado.',
                icono: LuShoppingCart,
                tono: 'bg-sky-50 text-sky-700',
              },
              {
                titulo: 'Productos',
                valor: datos.resumen.totalProductos,
                detalle: `${datos.resumen.productosActivos} activos`,
                ayuda: 'Total de productos del catálogo. Activos indica cuántos están marcados como activos.',
                icono: LuPackage,
                tono: 'bg-violet-50 text-violet-700',
              },
              ...(MODULO_CLIENTES
                ? [{
                    titulo: 'Clientes',
                    valor: datos.resumen.totalClientes,
                    detalle: 'en tu cartera',
                    ayuda: 'Cantidad total de clientes registrados.',
                    icono: LuUsers,
                    tono: 'bg-amber-50 text-amber-700',
                  }]
                : []),
            ].map((item, index) => {
              const Icon = item.icono;
              return (
                <motion.div
                  key={item.titulo}
                  {...animacionEntrada(0.05 + index * 0.05)}
                  {...animacionHover()}
                >
                  <Card className="h-full border-zinc-200/80 shadow-sm">
                    <div className="flex items-center justify-between gap-2 sm:gap-4">
                      <div>
                        <div className="flex items-center gap-1">
                          <p className="text-xs font-medium leading-tight text-zinc-600 sm:text-sm">{item.titulo}</p>
                          <HelpTooltip text={item.ayuda} />
                        </div>
                        <p className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950 tabular-nums sm:mt-2 sm:text-3xl">
                          {new Intl.NumberFormat('es-AR').format(item.valor)}
                        </p>
                        <p className="mt-1 text-xs text-zinc-500">{item.detalle}</p>
                      </div>
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11 ${item.tono}`}>
                        <Icon aria-hidden="true" size={18} />
                      </span>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </section>

          <section aria-label="Ventas recientes">
            <motion.div {...animacionEntrada(0.15)} className="min-w-0">
              <Card
                title="Ventas recientes"
                subtitle="Revisá los últimos movimientos y sus estados."
                actions={
                  <Link
                    href="/ventas"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-700 hover:text-zinc-950 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900"
                  >
                    Ver todas
                    <LuArrowUpRight aria-hidden="true" size={14} />
                  </Link>
                }
                className="border-zinc-200/80 shadow-sm"
              >
                <Table
                  columns={VENTAS_COLUMNAS}
                  data={datos.ventasRecientes}
                  getRowKey={(row) => row.id}
                  emptyMessage="Todavía no hay ventas. Cuando registres una, aparecerá aquí."
                />
              </Card>
            </motion.div>
          </section>

          <section
            aria-label="Inventario y accesos rápidos"
            className="grid grid-cols-1 gap-4 xl:grid-cols-[1.5fr_1fr]"
          >
            <motion.div {...animacionEntrada(0.2)} className="min-w-0">
              <Card
                title="Atención de inventario"
                subtitle={
                  datos.resumen.stockBajo > 0
                    ? 'Productos que alcanzaron el nivel mínimo o están por debajo.'
                    : 'El inventario está al día, no hay productos bajo el mínimo.'
                }
                actions={
                  <>
                    <HelpTooltip text="Cantidad total de productos cuyo stock está en el mínimo configurado o por debajo." />
                    <Badge
                      tone={datos.resumen.stockBajo > 0 ? 'warning' : 'success'}
                      className="border border-current/10 tabular-nums"
                    >
                      {datos.resumen.stockBajo} {datos.resumen.stockBajo === 1 ? 'producto' : 'productos'}
                    </Badge>
                  </>
                }
                className={`h-full shadow-sm ${
                  datos.resumen.stockBajo > 0
                    ? 'border-amber-200/80'
                    : 'border-zinc-200/80'
                }`}
                bodyClassName="pt-2.5"
              >
                {datos.stockBajo.length > 0 ? (
                  <>
                    <div className="mb-2 flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">
                      <LuTriangleAlert aria-hidden="true" size={16} className="mt-0.5 shrink-0" />
                      <p>
                        Hay productos que podrían impedir completar una venta. Revisá las cantidades antes de reponer.
                      </p>
                    </div>
                    <ul
                      aria-label="Productos con stock bajo"
                      className="grid max-h-64 grid-cols-1 gap-2.5 overflow-y-auto overscroll-contain pr-1 sm:max-h-48 sm:grid-cols-2"
                    >
                      {datos.stockBajo.map((producto) => {
                        const sinStock = producto.stockActual === 0;
                        const porcentaje = producto.stockMinimo > 0
                          ? Math.min(
                              100,
                              Math.max(
                                0,
                                Math.round((producto.stockActual / producto.stockMinimo) * 100),
                              ),
                            )
                          : 0;

                        return (
                          <li key={producto.id} className="min-w-0">
                            <Link
                              href={`/movimientos?reponer=1&productoId=${encodeURIComponent(producto.id)}`}
                              aria-label={`Cargar stock de ${producto.producto}`}
                              className={`group relative flex h-full flex-col overflow-hidden rounded-xl border bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.05),0_6px_16px_-12px_rgba(15,23,42,0.28)] transition-[border-color,box-shadow] duration-150 hover:shadow-[0_2px_4px_rgba(15,23,42,0.06),0_10px_22px_-14px_rgba(15,23,42,0.35)] focus-visible:outline-2 focus-visible:outline-offset-2 ${
                                sinStock
                                  ? 'border-red-200/80 focus-visible:outline-red-500'
                                  : 'border-amber-200/80 focus-visible:outline-amber-500'
                              }`}
                            >
                              <div className="flex items-start gap-2.5">
                                <span
                                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                                    sinStock
                                      ? 'bg-red-50 text-red-600 ring-1 ring-red-100'
                                      : 'bg-amber-50 text-amber-600 ring-1 ring-amber-100'
                                  }`}
                                >
                                  {sinStock ? (
                                    <LuTriangleAlert aria-hidden="true" size={15} />
                                  ) : (
                                    <LuPackage aria-hidden="true" size={15} />
                                  )}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <p
                                    className="truncate text-sm font-semibold leading-5 text-zinc-900"
                                    title={producto.producto}
                                  >
                                    {producto.producto}
                                  </p>
                                  <p className="truncate text-xs leading-4 text-zinc-500">
                                    {producto.categoria}
                                  </p>
                                </div>
                                <Badge
                                  tone={STOCK_TONO[producto.estado]}
                                  className={`shrink-0 border ${STOCK_BADGE_BORDE[producto.estado]}`}
                                >
                                  {producto.estado}
                                </Badge>
                              </div>

                              <div className="mt-3">
                                <div className="flex items-end justify-between gap-2">
                                  <p className="flex items-baseline gap-1.5">
                                    <span
                                      className={`text-xl font-semibold leading-none tabular-nums ${
                                        sinStock ? 'text-red-700' : 'text-amber-700'
                                      }`}
                                    >
                                      {producto.stockActual}
                                    </span>
                                    <span className="text-[11px] font-medium text-zinc-500">
                                      {producto.stockActual === 1 ? 'unidad' : 'unidades'}
                                    </span>
                                  </p>
                                  <span className="text-[11px] font-medium text-zinc-400">
                                    Mínimo {producto.stockMinimo}
                                  </span>
                                </div>
                                <div className="mt-1.5 flex items-center gap-2">
                                  <div
                                    className={`h-1.5 min-w-0 flex-1 overflow-hidden rounded-full ${
                                      sinStock ? 'bg-red-100' : 'bg-amber-100'
                                    }`}
                                  >
                                    <div
                                      className={`h-full rounded-full ${
                                        sinStock ? 'bg-red-500' : 'bg-amber-400'
                                      }`}
                                      style={{ width: `${porcentaje}%` }}
                                    />
                                  </div>
                                  <span
                                    className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-semibold leading-none transition-colors ${
                                      sinStock
                                        ? 'border-red-200 bg-red-50 text-red-700 group-hover:bg-red-100'
                                        : 'border-amber-200 bg-amber-50 text-amber-800 group-hover:bg-amber-100'
                                    }`}
                                  >
                                    <LuPlus aria-hidden="true" size={11} />
                                    Cargar stock
                                  </span>
                                </div>
                              </div>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                    <div className="mt-3 flex justify-end">
                      <Link
                        href="/movimientos?reponer=1"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-700 hover:text-zinc-950 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900"
                      >
                        Reponer stock
                        <LuArrowUpRight aria-hidden="true" size={14} />
                      </Link>
                    </div>
                  </>
                ) : (
                  <div className="flex min-h-36 flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 bg-zinc-50 px-5 text-center">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                      <LuPackage aria-hidden="true" size={19} />
                    </span>
                    <p className="mt-3 text-sm font-semibold text-zinc-800">Todo en orden</p>
                    <p className="mt-1 text-xs text-zinc-500">No hay productos que requieran reposición.</p>
                  </div>
                )}
              </Card>
            </motion.div>

            <motion.div {...animacionEntrada(0.25)} {...animacionPresion()}>
              <Card
                title="Accesos rápidos"
                subtitle="Tareas frecuentes, a un clic."
                className="h-full border-zinc-200/80 shadow-sm"
              >
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-1">
                  {ACCIONES_RAPIDAS.filter(
                    (accion) => accion.href !== '/clientes' || MODULO_CLIENTES,
                  ).map((accion) => {
                    const Icon = accion.icono;
                    return (
                      <Link
                        key={accion.etiqueta}
                        href={accion.href}
                        className="group flex min-h-16 items-center gap-3 rounded-xl border border-zinc-200 px-3 py-2.5 transition-colors hover:border-zinc-300 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900"
                      >
                        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${accion.tono}`}>
                          <Icon aria-hidden="true" size={17} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold text-zinc-800">{accion.etiqueta}</span>
                          <span className="mt-0.5 block text-xs text-zinc-500">{accion.descripcion}</span>
                        </span>
                        <LuArrowUpRight
                          aria-hidden="true"
                          size={15}
                          className="shrink-0 text-zinc-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        />
                      </Link>
                    );
                  })}
                </div>
              </Card>
            </motion.div>
          </section>
        </div>
      )}
    </>
  );
}

export default function DashboardPage() {
  const { user, isLoading } = useAuth();

  if (isLoading) return <DashboardSkeleton />;
  if (user?.rol === 'VENDEDOR') return <VendedorDashboard />;
  return <AdminDashboardPage />;
}
