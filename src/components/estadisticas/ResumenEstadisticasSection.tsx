'use client';

import { LuArrowDownRight, LuArrowUpRight, LuMinus } from 'react-icons/lu';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import IndicadorActualizacion from '@/components/IndicadorActualizacion';
import { obtenerResumenEstadisticas } from '@/services/estadisticas.service';
import type { ConsultaPeriodo } from '@/types/estadisticas';
import { formatearMoneda, formatearPorcentaje } from './formatos';
import { useSeccionEstadisticas } from './useSeccionEstadisticas';

interface ResumenEstadisticasSectionProps {
  periodo: ConsultaPeriodo;
}

function Variacion({ valor }: { valor: number | null }) {
  if (valor === null || !Number.isFinite(valor)) {
    return <p className="mt-2 text-xs text-zinc-500">Sin datos del perÃ­odo anterior</p>;
  }

  const subio = valor > 0;
  const bajo = valor < 0;
  const Icono = subio ? LuArrowUpRight : bajo ? LuArrowDownRight : LuMinus;
  const color = subio
    ? 'text-emerald-700'
    : bajo
      ? 'text-red-700'
      : 'text-zinc-500';
  const texto = subio ? 'AumentÃ³' : bajo ? 'DisminuyÃ³' : 'Sin cambios';

  return (
    <p className={`mt-2 flex items-center gap-1 text-xs ${color}`}>
      <Icono aria-hidden="true" size={14} />
      <span>{texto} {formatearPorcentaje(Math.abs(valor))} respecto al perÃ­odo anterior</span>
    </p>
  );
}

function EsqueletoResumen() {
  return (
    <div
      className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5"
      aria-label="Cargando resumen"
      aria-busy="true"
    >
      {Array.from({ length: 5 }, (_, indice) => (
        <div
          key={indice}
          className="animate-pulse rounded-xl border border-zinc-200 bg-white p-4"
        >
          <div className="h-4 w-24 rounded bg-zinc-200" />
          <div className="mt-4 h-7 w-32 rounded bg-zinc-200" />
          <div className="mt-3 h-3 w-40 rounded bg-zinc-100" />
        </div>
      ))}
    </div>
  );
}

export function ResumenEstadisticasSection({
  periodo,
}: ResumenEstadisticasSectionProps) {
  const {
    datos,
    error,
    cargando,
    ultimaActualizacion,
    actualizando,
    hayError,
    refrescar,
  } = useSeccionEstadisticas(
    () => obtenerResumenEstadisticas(periodo),
    JSON.stringify(periodo),
  );

  const encabezado = (
    <div className="flex items-center justify-between gap-3">
      <h2 id="estadisticas-resumen-titulo" className="text-lg font-semibold text-zinc-900">
        Resumen
      </h2>
      <IndicadorActualizacion
        ultimaActualizacion={ultimaActualizacion}
        actualizando={actualizando}
        hayError={hayError}
        refrescar={refrescar}
      />
    </div>
  );

  if (!datos && cargando) {
    return (
      <section aria-labelledby="estadisticas-resumen-titulo" className="space-y-3">
        {encabezado}
        <EsqueletoResumen />
      </section>
    );
  }

  if (!datos && error) {
    return (
      <section aria-labelledby="estadisticas-resumen-titulo" className="space-y-3">
        {encabezado}
        <Card>
          <div className="space-y-3">
            <p role="alert" className="text-sm text-red-700">{error}</p>
            <Button type="button" onClick={() => void refrescar()}>
              Reintentar
            </Button>
          </div>
        </Card>
      </section>
    );
  }

  if (!datos) return null;

  const tarjetas: {
    titulo: string;
    valor: string;
    variacion: number | null;
    detalle?: string;
  }[] = [
    { titulo: 'Ventas', valor: formatearMoneda(datos.actual.ventas), variacion: datos.variacion.ventas },
    {
      titulo: 'Ganancia',
      valor: formatearMoneda(datos.actual.ganancia),
      variacion: datos.variacion.ganancia,
      detalle: `Margen ${formatearPorcentaje(datos.actual.margenPorcentaje)}`,
    },
    { titulo: 'Unidades', valor: datos.actual.unidades.toLocaleString('es-AR'), variacion: datos.variacion.unidades },
    {
      titulo: 'Ticket promedio',
      valor: formatearMoneda(datos.actual.ticketPromedio),
      variacion: datos.variacion.ticketPromedio,
    },
    {
      titulo: 'Cantidad de ventas',
      valor: datos.actual.cantidadVentas.toLocaleString('es-AR'),
      variacion: datos.variacion.cantidadVentas,
    },
  ];

  return (
    <section aria-labelledby="estadisticas-resumen-titulo" className="space-y-3">
      {encabezado}

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-red-50 px-3 py-2">
          <p role="alert" className="text-sm text-red-700">
            No se pudo actualizar el resumen: {error}
          </p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => void refrescar()}
          >
            Reintentar
          </Button>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {tarjetas.map((tarjeta) => (
          <Card key={tarjeta.titulo} bodyClassName="p-4">
            <p className="text-sm font-medium text-zinc-500">{tarjeta.titulo}</p>
            <p className="mt-2 text-xl font-semibold tabular-nums text-zinc-900">
              {tarjeta.valor}
            </p>
            {tarjeta.detalle && (
              <p className="mt-1 text-xs text-zinc-500">{tarjeta.detalle}</p>
            )}
            <Variacion valor={tarjeta.variacion} />
          </Card>
        ))}
      </div>

      {datos.actual.coberturaCosto < 100 && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          La ganancia es estimada: el {formatearPorcentaje(datos.actual.coberturaCosto)} de
          {' '}las unidades vendidas tiene costo registrado.
        </p>
      )}

      {datos.actual.cantidadVentas === 0 && (
        <EmptyState
          title="Sin ventas en este perÃ­odo"
          description="No hay operaciones para mostrar en el resumen seleccionado."
        />
      )}
    </section>
  );
}
