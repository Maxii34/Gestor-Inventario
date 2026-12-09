'use client';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Table } from '@/components/tables/Table';
import type { TableColumn } from '@/components/tables';
import IndicadorActualizacion from '@/components/IndicadorActualizacion';
import { obtenerEstadisticasInventario } from '@/services/estadisticas.service';
import type { ProductoMayorStock } from '@/types/estadisticas';
import { formatearMoneda } from './formatos';
import { useSeccionEstadisticas } from './useSeccionEstadisticas';

const COLUMNAS_MAYOR_STOCK: TableColumn<ProductoMayorStock>[] = [
  { key: 'nombre', header: 'Producto' },
  {
    key: 'stock',
    header: 'Stock',
    align: 'right',
    render: (fila) => fila.stock.toLocaleString('es-AR'),
  },
  {
    key: 'valorCosto',
    header: 'Valor a costo',
    align: 'right',
    render: (fila) => formatearMoneda(fila.valorCosto),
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

export function InventarioEstadisticasSection() {
  const seccion = useSeccionEstadisticas(
    obtenerEstadisticasInventario,
    'inventario',
  );
  const datos = seccion.datos;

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

            <div>
              <h3 className="mb-2 text-sm font-semibold text-zinc-800">
                Productos con más stock acumulado
              </h3>
              <Table
                columns={COLUMNAS_MAYOR_STOCK}
                data={datos.mayorStock}
                getRowKey={(fila) => fila.productoId}
                caption="Los 10 productos con mayor valor de stock"
                emptyMessage="No hay productos con stock."
              />
            </div>
          </>
        )}
      </Card>
    </section>
  );
}
