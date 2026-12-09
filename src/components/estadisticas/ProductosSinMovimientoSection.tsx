'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Select, type SelectOption } from '@/components/ui/Select';
import { Table } from '@/components/tables/Table';
import type { TableColumn } from '@/components/tables';
import IndicadorActualizacion from '@/components/IndicadorActualizacion';
import { obtenerProductosSinMovimiento } from '@/services/estadisticas.service';
import type { ProductoSinMovimiento } from '@/types/estadisticas';
import { formatearFechaHora, formatearMoneda } from './formatos';
import { useSeccionEstadisticas } from './useSeccionEstadisticas';

const OPCIONES_DIAS: SelectOption[] = [
  { value: '30', label: 'Últimos 30 días' },
  { value: '60', label: 'Últimos 60 días' },
  { value: '90', label: 'Últimos 90 días' },
];

const COLUMNAS: TableColumn<ProductoSinMovimiento>[] = [
  { key: 'nombre', header: 'Producto' },
  {
    key: 'stock',
    header: 'Stock',
    align: 'right',
    render: (fila) => fila.stock.toLocaleString('es-AR'),
  },
  {
    key: 'valorStock',
    header: 'Valor inmovilizado',
    align: 'right',
    render: (fila) => formatearMoneda(fila.valorStock),
  },
  {
    key: 'ultimaVenta',
    header: 'Última venta',
    render: (fila) =>
      fila.ultimaVenta ? formatearFechaHora(fila.ultimaVenta) : 'Nunca se vendió',
  },
  {
    key: 'diasSinVenta',
    header: 'Días sin venta',
    align: 'right',
    render: (fila) =>
      fila.diasSinVenta === null ? '—' : fila.diasSinVenta.toLocaleString('es-AR'),
  },
];

function Esqueleto() {
  return (
    <div className="space-y-2" aria-label="Cargando productos sin movimiento" aria-busy="true">
      {Array.from({ length: 4 }, (_, indice) => (
        <div key={indice} className="h-12 animate-pulse rounded-lg bg-zinc-100" />
      ))}
    </div>
  );
}

export function ProductosSinMovimientoSection() {
  const [dias, setDias] = useState(30);
  const seccion = useSeccionEstadisticas(
    () => obtenerProductosSinMovimiento(dias),
    String(dias),
  );

  const totalInmovilizado = (seccion.datos ?? []).reduce(
    (total, fila) => total + fila.valorStock,
    0,
  );

  return (
    <section
      aria-labelledby="estadisticas-sin-movimiento-titulo"
      className="space-y-3"
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          id="estadisticas-sin-movimiento-titulo"
          className="text-lg font-semibold text-zinc-900"
        >
          Productos sin movimiento
        </h2>
        <IndicadorActualizacion
          ultimaActualizacion={seccion.ultimaActualizacion}
          actualizando={seccion.actualizando}
          hayError={seccion.hayError}
          refrescar={seccion.refrescar}
        />
      </div>

      <Card bodyClassName="space-y-4">
        <div className="w-full sm:max-w-64">
          <Select
            label="Período sin ventas"
            value={String(dias)}
            options={OPCIONES_DIAS}
            onChange={(event) => setDias(Number(event.currentTarget.value))}
          />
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
        ) : !seccion.datos || seccion.datos.length === 0 ? (
          <EmptyState
            title="Sin productos inmovilizados"
            description="Ningún producto activo lleva ese período sin venderse."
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

            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm font-medium text-amber-900">Dinero parado</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-amber-950">
                {formatearMoneda(totalInmovilizado)}
              </p>
              <p className="mt-1 text-xs text-amber-800">
                Suma del valor de stock de {seccion.datos.length.toLocaleString('es-AR')} productos sin ventas en el período.
              </p>
            </div>

            <Table
              columns={COLUMNAS}
              data={seccion.datos}
              getRowKey={(fila) => fila.productoId}
              caption="Productos sin movimiento en el período"
              emptyMessage="No hay productos sin movimiento."
            />
          </>
        )}
      </Card>
    </section>
  );
}
