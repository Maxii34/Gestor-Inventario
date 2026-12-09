'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Table } from '@/components/tables/Table';
import { Pagination, type TableColumn } from '@/components/tables';
import IndicadorActualizacion from '@/components/IndicadorActualizacion';
import {
  obtenerEstadisticasInventario,
  obtenerInventarioProductos,
} from '@/services/estadisticas.service';
import type {
  ConsultaPeriodo,
  OrdenInventarioProductos,
  ProductoInventario,
} from '@/types/estadisticas';
import { formatearMoneda } from './formatos';
import {
  useSeccionEstadisticas,
  useSeccionPaginada,
} from './useSeccionEstadisticas';

const LIMITE_PAGINA = 10;

const PESTANAS: {
  value: OrdenInventarioProductos;
  label: string;
  vacio: string;
}[] = [
  {
    value: 'mayor_valor',
    label: 'Mayor valor',
    vacio: 'No hay productos con stock para valorizar.',
  },
  {
    value: 'mayor_stock',
    label: 'Mayor stock',
    vacio: 'No hay productos con stock disponible.',
  },
  {
    value: 'stock_bajo',
    label: 'Stock bajo',
    vacio: 'No hay productos con stock bajo.',
  },
  {
    value: 'sin_stock',
    label: 'Sin stock',
    vacio: 'No hay productos sin stock.',
  },
];

const COLUMNAS: TableColumn<ProductoInventario>[] = [
  { key: 'nombre', header: 'Producto' },
  { key: 'categoria', header: 'Categoría' },
  {
    key: 'stock',
    header: 'Stock',
    align: 'right',
    render: (fila) => fila.stock.toLocaleString('es-AR'),
  },
  {
    key: 'stockMinimo',
    header: 'Stock mínimo',
    align: 'right',
    render: (fila) => fila.stockMinimo.toLocaleString('es-AR'),
  },
  {
    key: 'valorCosto',
    header: 'Valor a costo',
    align: 'right',
    render: (fila) => formatearMoneda(fila.valorCosto),
  },
  {
    key: 'valorVenta',
    header: 'Valor a venta',
    align: 'right',
    render: (fila) => formatearMoneda(fila.valorVenta),
  },
];

function Esqueleto() {
  return (
    <div className="space-y-4" aria-label="Cargando inventario" aria-busy="true">
      <div className="h-3 animate-pulse rounded-full bg-zinc-100" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {Array.from({ length: 3 }, (_, indice) => (
          <div key={indice} className="h-20 animate-pulse rounded-xl bg-zinc-100" />
        ))}
      </div>
    </div>
  );
}

function EsqueletoTabla() {
  return (
    <div className="space-y-2" aria-label="Cargando productos del inventario" aria-busy="true">
      {Array.from({ length: 5 }, (_, indice) => (
        <div key={indice} className="h-12 animate-pulse rounded-lg bg-zinc-100" />
      ))}
    </div>
  );
}

interface InventarioEstadisticasSectionProps {
  periodo: ConsultaPeriodo;
}

export function InventarioEstadisticasSection({
  periodo,
}: InventarioEstadisticasSectionProps) {
  const [orden, setOrden] = useState<OrdenInventarioProductos>('mayor_valor');
  const seccion = useSeccionEstadisticas(
    obtenerEstadisticasInventario,
    'inventario',
  );
  const listado = useSeccionPaginada(
    (pagina) => obtenerInventarioProductos(orden, pagina, LIMITE_PAGINA),
    JSON.stringify({ periodo, orden }),
  );
  const datos = seccion.datos;
  const pestana = PESTANAS.find((opcion) => opcion.value === orden) ?? PESTANAS[0];

  const total = datos?.totalProductos ?? 0;
  const porcentaje = (cantidad: number): number =>
    total > 0 ? (cantidad / total) * 100 : 0;

  return (
    <section
      aria-labelledby="estadisticas-inventario-titulo"
      className="space-y-3"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="estadisticas-inventario-titulo" className="text-lg font-semibold text-zinc-900">
          Inventario
        </h2>
        <IndicadorActualizacion
          ultimaActualizacion={seccion.ultimaActualizacion}
          actualizando={seccion.actualizando}
          hayError={seccion.hayError}
          refrescar={seccion.refrescar}
        />
      </div>

      <Card bodyClassName="space-y-4">
        {seccion.cargando && !datos ? (
          <Esqueleto />
        ) : seccion.error && !datos ? (
          <div className="space-y-3">
            <p role="alert" className="text-sm text-red-700">{seccion.error}</p>
            <Button type="button" onClick={() => void seccion.refrescar()}>
              Reintentar
            </Button>
          </div>
        ) : !datos || datos.totalProductos === 0 ? (
          <EmptyState
            title="Sin productos en el inventario"
            description="Agregá productos al catálogo para ver su estado y valor."
          />
        ) : (
          <>
            {seccion.error && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-red-50 px-3 py-2">
                <p role="alert" className="text-sm text-red-700">
                  No se pudo actualizar: {seccion.error}
                </p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => void seccion.refrescar()}
                >
                  Reintentar
                </Button>
              </div>
            )}

            <div>
              <p id="inventario-distribucion-resumen" className="text-sm text-zinc-600">
                {datos.normales.toLocaleString('es-AR')} normales,{' '}
                {datos.bajos.toLocaleString('es-AR')} con stock bajo y{' '}
                {datos.sinStock.toLocaleString('es-AR')} sin stock.
              </p>
              <div
                className="mt-2 flex h-3 overflow-hidden rounded-full bg-zinc-100"
                role="img"
                aria-label="Distribución de productos por estado de stock"
                aria-describedby="inventario-distribucion-resumen"
              >
                <span className="bg-emerald-500" style={{ width: `${porcentaje(datos.normales)}%` }} />
                <span className="bg-amber-400" style={{ width: `${porcentaje(datos.bajos)}%` }} />
                <span className="bg-red-500" style={{ width: `${porcentaje(datos.sinStock)}%` }} />
              </div>
              <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-zinc-700" aria-label="Leyenda">
                <li className="inline-flex items-center gap-2">
                  <span aria-hidden="true" className="h-3 w-3 rounded-full bg-emerald-500" />
                  Normales: {datos.normales.toLocaleString('es-AR')}
                </li>
                <li className="inline-flex items-center gap-2">
                  <span aria-hidden="true" className="h-3 w-3 rounded-full bg-amber-400" />
                  Stock bajo: {datos.bajos.toLocaleString('es-AR')}
                </li>
                <li className="inline-flex items-center gap-2">
                  <span aria-hidden="true" className="h-3 w-3 rounded-full bg-red-500" />
                  Sin stock: {datos.sinStock.toLocaleString('es-AR')}
                </li>
              </ul>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                <p className="text-sm text-zinc-600">Valor a precio de costo</p>
                <p className="mt-1 text-xl font-semibold tabular-nums text-zinc-900">
                  {formatearMoneda(datos.valorCosto)}
                </p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                <p className="text-sm text-zinc-600">Valor a precio de venta</p>
                <p className="mt-1 text-xl font-semibold tabular-nums text-zinc-900">
                  {formatearMoneda(datos.valorVenta)}
                </p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                <p className="text-sm text-zinc-600">Margen potencial</p>
                <p className="mt-1 text-xl font-semibold tabular-nums text-zinc-900">
                  {formatearMoneda(datos.margenPotencial)}
                </p>
              </div>
            </div>

            {datos.bajos > 0 && (
              <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
                Definí el stock mínimo de cada producto para que el sistema te avise.
              </p>
            )}

            <div className="space-y-3">
              <div role="tablist" aria-label="Filtrar productos del inventario" className="flex flex-wrap gap-2">
                {PESTANAS.map((opcion) => {
                  const activa = orden === opcion.value;
                  return (
                    <button
                      key={opcion.value}
                      type="button"
                      role="tab"
                      aria-selected={activa}
                      onClick={() => setOrden(opcion.value)}
                      className={`min-h-11 rounded-lg border px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 ${
                        activa
                          ? 'border-zinc-900 bg-zinc-900 text-white'
                          : 'border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50'
                      }`}
                    >
                      {opcion.label}
                    </button>
                  );
                })}
              </div>

              {listado.cargando && !listado.datos ? (
                <EsqueletoTabla />
              ) : listado.error && !listado.datos ? (
                <div className="space-y-3">
                  <p role="alert" className="text-sm text-red-700">{listado.error}</p>
                  <Button type="button" onClick={() => void listado.refrescar()}>
                    Reintentar
                  </Button>
                </div>
              ) : !listado.datos || listado.datos.meta.total === 0 ? (
                <EmptyState
                  title={`Sin productos en "${pestana.label}"`}
                  description={pestana.vacio}
                />
              ) : (
                <>
                  {listado.error && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-red-50 px-3 py-2">
                      <p role="alert" className="text-sm text-red-700">
                        No se pudo actualizar: {listado.error}
                      </p>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => void listado.refrescar()}
                      >
                        Reintentar
                      </Button>
                    </div>
                  )}

                  <div aria-busy={listado.cargando}>
                    {listado.cargando && (
                      <p role="status" aria-live="polite" className="mb-2 text-xs text-zinc-500">
                        Cargando página…
                      </p>
                    )}
                    <Table
                      columns={COLUMNAS}
                      data={listado.datos.data}
                      getRowKey={(fila) => fila.productoId}
                      caption={`Productos en "${pestana.label}"`}
                      emptyMessage={pestana.vacio}
                    />
                  </div>

                  <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
                    <p className="text-xs text-zinc-500">
                      Página {listado.pagina} de {listado.totalPaginas} ·{' '}
                      {listado.total.toLocaleString('es-AR')} productos
                    </p>
                    <Pagination
                      page={listado.pagina}
                      totalPages={listado.totalPaginas}
                      onPageChange={listado.irAPagina}
                      disabled={listado.cargando}
                      compactOnMobile
                      ariaLabel={`Paginación de ${pestana.label}`}
                    />
                  </div>
                </>
              )}
            </div>
          </>
        )}
      </Card>
    </section>
  );
}
