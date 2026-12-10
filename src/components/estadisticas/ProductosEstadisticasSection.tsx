'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Table } from '@/components/tables/Table';
import { Pagination, type TableColumn } from '@/components/tables';
import IndicadorActualizacion from '@/components/IndicadorActualizacion';
import { obtenerProductosEstadisticas } from '@/services/estadisticas.service';
import type {
  ConsultaPeriodo,
  OrdenProductosEstadisticas,
  ProductoEstadistica,
} from '@/types/estadisticas';
import { formatearMoneda } from './formatos';
import { useSeccionPaginada } from './useSeccionEstadisticas';

interface ProductosEstadisticasSectionProps {
  periodo: ConsultaPeriodo;
}

const LIMITE_PAGINA = 10;

const ORDENES: { value: OrdenProductosEstadisticas; label: string }[] = [
  { value: 'mas_vendidos', label: 'Más vendidos' },
  { value: 'mayor_facturacion', label: 'Mayor facturación' },
  { value: 'menos_vendidos', label: 'Menos vendidos' },
];

const COLUMNAS: TableColumn<ProductoEstadistica>[] = [
  { key: 'nombre', header: 'Producto' },
  { key: 'categoria', header: 'Categoría' },
  {
    key: 'unidades',
    header: 'Unidades',
    align: 'right',
    render: (fila) => fila.unidades.toLocaleString('es-AR'),
  },
  {
    key: 'ventas',
    header: 'Ventas',
    align: 'right',
    render: (fila) => formatearMoneda(fila.ventas),
  },
  {
    key: 'ganancia',
    header: 'Ganancia',
    align: 'right',
    render: (fila) => formatearMoneda(fila.ganancia),
  },
  {
    key: 'stock',
    header: 'Stock',
    align: 'right',
    render: (fila) => fila.stock.toLocaleString('es-AR'),
  },
];

function Esqueleto() {
  return (
    <div className="space-y-3" aria-label="Cargando productos" aria-busy="true">
      {Array.from({ length: 5 }, (_, indice) => (
        <div key={indice} className="space-y-2">
          <div className="h-4 w-40 animate-pulse rounded bg-zinc-200" />
          <div className="h-2 w-full animate-pulse rounded-full bg-zinc-100" />
        </div>
      ))}
    </div>
  );
}

export function ProductosEstadisticasSection({
  periodo,
}: ProductosEstadisticasSectionProps) {
  const [orden, setOrden] = useState<OrdenProductosEstadisticas>('mas_vendidos');
  const [ranking, setRanking] = useState<ProductoEstadistica[] | null>(null);
  const seccion = useSeccionPaginada(
    (pagina) =>
      obtenerProductosEstadisticas({
        ...periodo,
        orden,
        page: pagina,
        limit: LIMITE_PAGINA,
      }),
    JSON.stringify({ periodo, orden }),
  );

  useEffect(() => {
    if (!seccion.datos) {
      setRanking(null);
      return;
    }
    if (seccion.datos.meta.page === 1) {
      setRanking(seccion.datos.data);
    }
  }, [seccion.datos]);

  const filas = seccion.datos?.data ?? [];
  const productosRanking = ranking ?? [];
  const usaFacturacion = orden === 'mayor_facturacion';
  const valorDe = (fila: ProductoEstadistica): number =>
    usaFacturacion ? fila.ventas : fila.unidades;
  const maximo = Math.max(1, ...productosRanking.map(valorDe));
  const formatearValor = (valor: number): string =>
    usaFacturacion ? formatearMoneda(valor) : `${valor.toLocaleString('es-AR')} u.`;
  const etiquetaRanking =
    orden === 'mayor_facturacion'
      ? 'mayor facturación'
      : orden === 'mas_vendidos'
        ? 'más unidades vendidas'
        : 'menos unidades vendidas';

  return (
    <section aria-labelledby="estadisticas-productos-titulo" className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 id="estadisticas-productos-titulo" className="text-lg font-semibold text-zinc-900">
          Productos
        </h2>
        <IndicadorActualizacion
          ultimaActualizacion={seccion.ultimaActualizacion}
          actualizando={seccion.actualizando}
          hayError={seccion.hayError}
          refrescar={seccion.refrescar}
        />
      </div>

      <Card bodyClassName="space-y-4">
        <div role="tablist" aria-label="Ordenar productos" className="flex flex-wrap gap-2">
          {ORDENES.map((opcion) => {
            const activo = orden === opcion.value;
            return (
              <button
                key={opcion.value}
                type="button"
                role="tab"
                aria-selected={activo}
                onClick={() => setOrden(opcion.value)}
                className={`min-h-11 rounded-lg border px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 ${
                  activo
                    ? 'border-zinc-900 bg-zinc-900 text-white'
                    : 'border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50'
                }`}
              >
                {opcion.label}
              </button>
            );
          })}
        </div>

        {seccion.cargando && !seccion.datos ? (
          <Esqueleto />
        ) : seccion.error && !seccion.datos ? (
          <div className="space-y-3">
            <p role="alert" className="text-sm text-red-700">{seccion.error}</p>
            <Button type="button" onClick={() => void seccion.refrescar()}>
              Reintentar
            </Button>
          </div>
        ) : !seccion.datos || seccion.datos.meta.total === 0 ? (
          <EmptyState
            title="Sin productos para este período"
            description="No hay productos para el orden y el período seleccionados."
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

            {productosRanking.length > 0 && (
              <>
                <p id="productos-barras-resumen" className="text-sm text-zinc-600">
                  Los {productosRanking.length} productos con {etiquetaRanking} del período.
                </p>
                <ul
                  aria-labelledby="productos-barras-resumen"
                  className="space-y-3"
                >
                  {productosRanking.map((fila) => (
                    <li key={fila.productoId} className="space-y-1">
                      <div className="flex items-baseline justify-between gap-2 text-sm">
                        <span className="truncate font-medium text-zinc-800" title={fila.nombre}>
                          {fila.nombre}
                        </span>
                        <span className="shrink-0 tabular-nums text-zinc-600">
                          {formatearValor(valorDe(fila))}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-zinc-100" aria-hidden="true">
                        <div
                          className="h-full rounded-full bg-indigo-500"
                          style={{ width: `${(valorDe(fila) / maximo) * 100}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}

            <details>
              <summary className="w-fit cursor-pointer text-sm font-medium text-indigo-700 underline underline-offset-2">
                Ver datos
              </summary>
              <div className="mt-3 space-y-3" aria-busy={seccion.cargando}>
                {seccion.cargando && (
                  <p role="status" aria-live="polite" className="text-xs text-zinc-500">
                    Cargando página…
                  </p>
                )}
                <Table
                  columns={COLUMNAS}
                  data={filas}
                  getRowKey={(fila) => fila.productoId}
                  caption="Productos del período"
                  emptyMessage="No hay productos para mostrar."
                />
                <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
                  <p className="text-xs text-zinc-500">
                    Página {seccion.pagina} de {seccion.totalPaginas} ·{' '}
                    {seccion.total.toLocaleString('es-AR')} productos
                  </p>
                  <Pagination
                    page={seccion.pagina}
                    totalPages={seccion.totalPaginas}
                    onPageChange={seccion.irAPagina}
                    disabled={seccion.cargando}
                    compactOnMobile
                    ariaLabel="Paginación de productos"
                  />
                </div>
              </div>
            </details>
          </>
        )}
      </Card>
    </section>
  );
}
