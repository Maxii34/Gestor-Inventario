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
  LuReceipt,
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
import { formatearPorcentaje } from '@/components/estadisticas/formatos';
import { useRecaudacion } from '@/components/estadisticas';
import { useAuth } from '@/context/AuthContext';
import { useSuscripcion } from '@/context/SuscripcionContext';
import { useAutoRefresh } from '@/hooks/useAutoRefresh';
import { ApiError } from '@/lib/api/client';
import { MODULO_CLIENTES, MOSTRAR_MONTO_PROPIO } from '@/lib/config';
import { getDatosDashboard } from '@/services/dashboard.service';
import {
  obtenerEstadisticasInventario,
  obtenerMisVentas,
  obtenerResumenEstadisticas,
  type MisVentas,
} from '@/services/estadisticas.service';
import { listarVentas, type BackendVenta } from '@/services/ventas.service';
import type { InventarioEstadisticas, ResumenEstadisticas } from '@/types/estadisticas';
import type {
  DatosDashboard,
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
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-2 sm:gap-3 xl:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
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
    let cancelado = false;
    void Promise.resolve().then(() => {
      if (cancelado) return;
      void cargarMisVentas();
      void cargarUltimasVentas();
    });
    return () => {
      cancelado = true;
    };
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
              <div
                className={`grid grid-cols-2 gap-2 sm:gap-3 ${
                  MOSTRAR_MONTO_PROPIO ? 'sm:grid-cols-3' : ''
                }`}
                aria-label="Cargando tus ventas de hoy"
              >
                <div className="h-28 animate-pulse rounded-xl border border-zinc-200 bg-white" />
                <div className="h-28 animate-pulse rounded-xl border border-zinc-200 bg-white" />
                {MOSTRAR_MONTO_PROPIO && (
                  <div className="h-28 animate-pulse rounded-xl border border-zinc-200 bg-white" />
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
                  className={`grid grid-cols-2 gap-2 sm:gap-3 ${
                    MOSTRAR_MONTO_PROPIO ? 'sm:grid-cols-3' : ''
                  }`}
                >
                  {[
                    {
                      titulo: 'Cantidad de ventas',
                      valor: misVentas.cantidadVentas.toLocaleString('es-AR'),
                      detalle: 'Operaciones de hoy',
                      icono: LuShoppingCart,
                      tono: 'bg-violet-50 text-violet-700',
                    },
                    {
                      titulo: 'Unidades vendidas',
                      valor: misVentas.unidadesVendidas.toLocaleString('es-AR'),
                      detalle: 'Ítems vendidos hoy',
                      icono: LuPackage,
                      tono: 'bg-sky-50 text-sky-700',
                    },
                    ...(MOSTRAR_MONTO_PROPIO
                      ? [
                          {
                            titulo: 'Monto vendido',
                            valor: formatCurrency(misVentas.totalVendido),
                            detalle: 'Total facturado hoy',
                            icono: LuCircleDollarSign,
                            tono: 'bg-emerald-50 text-emerald-700',
                          },
                        ]
                      : []),
                  ].map((item) => {
                    const Icono = item.icono;
                    return (
                      <div
                        key={item.titulo}
                        className="rounded-xl border border-zinc-200 bg-white p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs font-medium leading-tight text-zinc-600 sm:text-sm">
                              {item.titulo}
                            </p>
                            <p className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950 tabular-nums sm:mt-2 sm:text-3xl">
                              {item.valor}
                            </p>
                            <p className="mt-1 text-xs text-zinc-500">{item.detalle}</p>
                          </div>
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11 ${item.tono}`}
                          >
                            <Icono aria-hidden="true" size={18} />
                          </span>
                        </div>
                      </div>
                    );
                  })}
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
  const [resumenHoy, setResumenHoy] = useState<ResumenEstadisticas | null>(null);
  const [inventario, setInventario] = useState<InventarioEstadisticas | null>(null);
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
        const [dashboard, resumen, stock] = await Promise.all([
          getDatosDashboard(),
          obtenerResumenEstadisticas({ periodo: 'hoy' }),
          obtenerEstadisticasInventario(),
        ]);
        setDatos(dashboard);
        setResumenHoy(resumen);
        setInventario(stock);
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

          <section aria-label="Resumen de hoy" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold text-zinc-900">Hoy</h2>
                <p className="text-sm text-zinc-500">Actividad de ventas del día.</p>
              </div>
              <Link
                href="/estadisticas"
                className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-700 hover:text-indigo-900 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700"
              >
                Ver estadísticas completas
                <LuArrowUpRight aria-hidden="true" size={15} />
              </Link>
            </div>

            {isLoading && !resumenHoy ? (
              <div className="grid grid-cols-2 gap-2 sm:gap-3 xl:grid-cols-4" aria-hidden="true">
                {[0, 1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="h-28 animate-pulse rounded-xl border border-zinc-200 bg-white"
                  />
                ))}
              </div>
            ) : resumenHoy ? (
              <div className="grid grid-cols-2 gap-2 sm:gap-3 xl:grid-cols-4">
                {[
                  {
                    titulo: 'Ventas',
                    valor: formatCurrency(resumenHoy.actual.ventas),
                    detalle: 'Facturado hoy',
                    ayuda: 'Total vendido durante el día de hoy.',
                    icono: LuCircleDollarSign,
                    tono: 'bg-emerald-50 text-emerald-700',
                  },
                  {
                    titulo: 'Ganancia',
                    valor: formatCurrency(resumenHoy.actual.ganancia),
                    detalle: `Margen ${formatearPorcentaje(resumenHoy.actual.margenPorcentaje)}`,
                    ayuda: 'Ganancia estimada del día según el costo registrado.',
                    icono: LuBanknote,
                    tono: 'bg-sky-50 text-sky-700',
                  },
                  {
                    titulo: 'Cantidad de ventas',
                    valor: resumenHoy.actual.cantidadVentas.toLocaleString('es-AR'),
                    detalle: 'Operaciones de hoy',
                    ayuda: 'Cantidad de ventas registradas durante el día.',
                    icono: LuShoppingCart,
                    tono: 'bg-violet-50 text-violet-700',
                  },
                  {
                    titulo: 'Ticket promedio',
                    valor: formatCurrency(resumenHoy.actual.ticketPromedio),
                    detalle: 'Promedio por venta',
                    ayuda: 'Importe promedio por venta del día.',
                    icono: LuReceipt,
                    tono: 'bg-amber-50 text-amber-700',
                  },
                ].map((item) => {
                  const Icon = item.icono;
                  return (
                    <Card key={item.titulo} className="h-full border-zinc-200/80 shadow-sm">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1">
                            <p className="text-xs font-medium leading-tight text-zinc-600 sm:text-sm">
                              {item.titulo}
                            </p>
                            <HelpTooltip text={item.ayuda} />
                          </div>
                          <p className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950 tabular-nums sm:mt-2 sm:text-3xl">
                            {item.valor}
                          </p>
                          <p className="mt-1 text-xs text-zinc-500">{item.detalle}</p>
                        </div>
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11 ${item.tono}`}
                        >
                          <Icon aria-hidden="true" size={18} />
                        </span>
                      </div>
                    </Card>
                  );
                })}
              </div>
            ) : null}

            {inventario && (
              <Card
                className={`border ${
                  inventario.sinStock > 0 || inventario.bajos > 0
                    ? 'border-amber-200/80'
                    : 'border-emerald-200/80'
                }`}
                bodyClassName="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      inventario.sinStock > 0 || inventario.bajos > 0
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    <LuPackage aria-hidden="true" size={18} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-zinc-900">Estado del inventario</p>
                    <p className="text-sm text-zinc-600">
                      {inventario.sinStock.toLocaleString('es-AR')} sin stock y{' '}
                      {inventario.bajos.toLocaleString('es-AR')} con stock bajo.
                    </p>
                  </div>
                </div>
                <Link
                  href="/productos"
                  className="inline-flex w-fit items-center gap-1 text-sm font-semibold text-zinc-700 hover:text-zinc-950 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900"
                >
                  Ir a Productos
                  <LuArrowUpRight aria-hidden="true" size={14} />
                </Link>
              </Card>
            )}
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

          <section aria-label="Accesos rápidos">
            <motion.div {...animacionEntrada(0.25)} {...animacionPresion()}>
              <Card
                title="Accesos rápidos"
                subtitle="Tareas frecuentes, a un clic."
                className="h-full border-zinc-200/80 shadow-sm"
              >
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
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
