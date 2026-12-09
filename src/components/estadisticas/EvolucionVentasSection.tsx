'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Select, type SelectOption } from '@/components/ui/Select';
import { Table } from '@/components/tables/Table';
import type { TableColumn } from '@/components/tables';
import IndicadorActualizacion from '@/components/IndicadorActualizacion';
import { useAutoRefresh } from '@/hooks/useAutoRefresh';
import { obtenerSerieEstadisticas } from '@/services/estadisticas.service';
import type {
  ConsultaPeriodo,
  GranularidadSerie,
  PuntoSerie,
  SerieEstadisticas,
} from '@/types/estadisticas';
import {
  formatearFechaISO,
  formatearMoneda,
  formatearPesosAbreviados,
} from './formatos';

type GranularidadSeleccionada = GranularidadSerie | 'auto';

interface EvolucionVentasSectionProps {
  periodo: ConsultaPeriodo;
}

interface FilaSerie extends PuntoSerie {
  fechaAnterior: string | null;
  ventasAnterior: number | null;
}

const OPCIONES_GRANULARIDAD: SelectOption[] = [
  { value: 'auto', label: 'Automática' },
  { value: 'dia', label: 'Día' },
  { value: 'semana', label: 'Semana' },
  { value: 'mes', label: 'Mes' },
];

function esGranularidad(valor: string): valor is GranularidadSeleccionada {
  return OPCIONES_GRANULARIDAD.some((opcion) => opcion.value === valor);
}

function mensajeDeError(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'No se pudo cargar la evolución de ventas.';
}

function EsqueletoGrafico() {
  return (
    <div
      className="h-80 animate-pulse rounded-lg bg-zinc-100"
      aria-label="Cargando evolución de ventas"
      aria-busy="true"
    />
  );
}

const ANCHO_GRAFICO = 960;
const ALTO_GRAFICO = 360;
const EJE_IZQUIERDO = 92;
const EJE_DERECHO = 940;
const EJE_SUPERIOR = 20;
const EJE_INFERIOR = 292;

function crearRuta(puntos: { x: number; y: number }[]): string {
  return puntos
    .map((punto, indice) => `${indice === 0 ? 'M' : 'L'} ${punto.x} ${punto.y}`)
    .join(' ');
}

export function EvolucionVentasSection({
  periodo,
}: EvolucionVentasSectionProps) {
  const [granularidad, setGranularidad] =
    useState<GranularidadSeleccionada>('auto');
  const [comparar, setComparar] = useState(false);
  const [datos, setDatos] = useState<SerieEstadisticas | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const [indiceActivo, setIndiceActivo] = useState<number | null>(null);
  const consultaRef = useRef({ periodo, granularidad, comparar });
  const secuenciaRef = useRef(0);
  const consultaCargadaRef = useRef('');
  consultaRef.current = { periodo, granularidad, comparar };

  const cargar = useCallback(async () => {
    const secuencia = ++secuenciaRef.current;
    const consulta = consultaRef.current;
    const clave = JSON.stringify(consulta);
    setCargando(true);
    setError(null);
    try {
      const resultado = await obtenerSerieEstadisticas({
        ...consulta.periodo,
        granularidad: consulta.granularidad === 'auto'
          ? undefined
          : consulta.granularidad,
        comparar: consulta.comparar,
      });
      if (secuencia !== secuenciaRef.current) return;
      consultaCargadaRef.current = clave;
      setDatos(resultado);
    } catch (error) {
      if (secuencia !== secuenciaRef.current) return;
      setError(mensajeDeError(error));
      throw error;
    } finally {
      if (secuencia === secuenciaRef.current) setCargando(false);
    }
  }, []);

  const autoRefresh = useAutoRefresh(cargar, {
    intervaloMs: 300000,
    inactividadMs: 0,
  });
  const encabezado = (
    <div className="flex items-center justify-between gap-3">
      <h2 id="estadisticas-evolucion-titulo" className="text-lg font-semibold text-zinc-900">
        Evolución de ventas
      </h2>
      <IndicadorActualizacion
        ultimaActualizacion={autoRefresh.ultimaActualizacion}
        actualizando={autoRefresh.actualizando}
        hayError={autoRefresh.hayError}
        refrescar={autoRefresh.refrescar}
      />
    </div>
  );

  useEffect(() => {
    const clave = JSON.stringify({ periodo, granularidad, comparar });
    const secuencia = ++secuenciaRef.current;
    consultaCargadaRef.current = '';
    setDatos(null);
    setError(null);
    void autoRefresh.refrescar().then(() => {
      if (secuencia !== secuenciaRef.current) return;
      if (consultaCargadaRef.current !== clave) {
        void autoRefresh.refrescar();
      }
    });
    return () => {
      secuenciaRef.current += 1;
    };
  }, [periodo, granularidad, comparar, autoRefresh.refrescar]);

  const filas = useMemo<FilaSerie[]>(
    () =>
      datos?.puntos.map((punto, indice) => ({
        ...punto,
        fechaAnterior: datos.anterior?.[indice]?.fecha ?? null,
        ventasAnterior: datos.anterior?.[indice]?.ventas ?? null,
      })) ?? [],
    [datos],
  );

  const totalVentas = filas.reduce((total, fila) => total + fila.ventas, 0);
  const totalAnterior = filas.reduce(
    (total, fila) => total + (fila.ventasAnterior ?? 0),
    0,
  );
  const maximoVentas = Math.max(
    1,
    ...filas.map((fila) => fila.ventas),
    ...(comparar ? filas.map((fila) => fila.ventasAnterior ?? 0) : []),
  );
  const escalaY = Math.ceil(maximoVentas / 4) * 4 || 1;
  const xDe = (indice: number): number =>
    filas.length <= 1
      ? (EJE_IZQUIERDO + EJE_DERECHO) / 2
      : EJE_IZQUIERDO +
        (indice * (EJE_DERECHO - EJE_IZQUIERDO)) / (filas.length - 1);
  const yDe = (valor: number): number =>
    EJE_INFERIOR - (valor / escalaY) * (EJE_INFERIOR - EJE_SUPERIOR);
  const puntosActuales = filas.map((fila, indice) => ({
    x: xDe(indice),
    y: yDe(fila.ventas),
  }));
  const puntosAnteriores = filas.flatMap((fila, indice) =>
    fila.ventasAnterior === null
      ? []
      : [{ x: xDe(indice), y: yDe(fila.ventasAnterior) }],
  );
  const resumenGrafico = datos
    ? `Se muestran ${datos.puntos.length} tramos, con ${formatearMoneda(totalVentas)} en ventas.`
    : 'La evolución de ventas se mostrará cuando termine la carga.';
  const columnas: TableColumn<FilaSerie>[] = [
    {
      key: 'fecha',
      header: 'Fecha',
      render: (fila) => formatearFechaISO(fila.fecha, datos?.granularidad),
    },
    {
      key: 'ventas',
      header: 'Ventas',
      align: 'right',
      render: (fila) => formatearMoneda(fila.ventas),
    },
    {
      key: 'cantidadVentas',
      header: 'Cantidad de ventas',
      align: 'right',
      render: (fila) => fila.cantidadVentas.toLocaleString('es-AR'),
    },
    ...(comparar
      ? [{
          key: 'ventasAnterior',
          header: 'Período anterior',
          align: 'right' as const,
          render: (fila: FilaSerie) =>
            fila.ventasAnterior === null
              ? '—'
              : `${formatearMoneda(fila.ventasAnterior)} (${formatearFechaISO(fila.fechaAnterior ?? '', datos?.granularidad)})`,
        }]
      : []),
  ];
  const indicesEjeX = filas.length <= 6
    ? filas.map((_, indice) => indice)
    : Array.from({ length: 6 }, (_, indice) =>
        Math.round((indice * (filas.length - 1)) / 5),
      );
  const filaActiva = indiceActivo === null ? null : filas[indiceActivo] ?? null;

  if (!datos && cargando) {
    return (
      <section aria-labelledby="estadisticas-evolucion-titulo" className="space-y-3">
        {encabezado}
        <Card><EsqueletoGrafico /></Card>
      </section>
    );
  }

  if (!datos && error) {
    return (
      <section aria-labelledby="estadisticas-evolucion-titulo" className="space-y-3">
        {encabezado}
        <Card>
          <div className="space-y-3">
            <p role="alert" className="text-sm text-red-700">{error}</p>
            <Button type="button" onClick={() => void autoRefresh.refrescar()}>
              Reintentar
            </Button>
          </div>
        </Card>
      </section>
    );
  }

  if (!datos) return null;

  return (
    <section aria-labelledby="estadisticas-evolucion-titulo" className="space-y-3">
      {encabezado}

      <Card bodyClassName="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <Select
            label="Granularidad"
            value={granularidad}
            options={OPCIONES_GRANULARIDAD}
            onChange={(event) => {
              const valor = event.currentTarget.value;
              if (esGranularidad(valor)) setGranularidad(valor);
            }}
          />
          <label className="flex min-h-11 items-center gap-2 text-sm text-zinc-700">
            <input
              type="checkbox"
              checked={comparar}
              onChange={(event) => setComparar(event.currentTarget.checked)}
              className="h-4 w-4 rounded border-zinc-300 accent-zinc-900"
            />
            Comparar con el período anterior
          </label>
        </div>
        {error && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-red-50 px-3 py-2">
            <p role="alert" className="text-sm text-red-700">
              No se pudo actualizar la evolución: {error}
            </p>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => void autoRefresh.refrescar()}
            >
              Reintentar
            </Button>
          </div>
        )}

        {totalVentas === 0 && (
          <EmptyState
            title="Sin ventas en este período"
            description="No hay importes para representar en la evolución seleccionada."
          />
        )}

        <p id="evolucion-ventas-resumen" className="text-sm text-zinc-600" aria-live="polite">
          {resumenGrafico}
          {comparar && datos.anterior && (
            <> El período anterior suma {formatearMoneda(totalAnterior)}.</>
          )}
        </p>

        <div className="w-full min-w-0 overflow-hidden">
          <svg
            viewBox={`0 0 ${ANCHO_GRAFICO} ${ALTO_GRAFICO}`}
            role="group"
            aria-label="Gráfico de líneas de ventas por período"
            aria-describedby="evolucion-ventas-resumen"
            className="h-80 w-full"
            preserveAspectRatio="xMidYMid meet"
            onPointerLeave={() => setIndiceActivo(null)}
          >
            {[0, 1, 2, 3, 4].map((paso) => {
              const valor = (escalaY * paso) / 4;
              const y = yDe(valor);
              return (
                <g key={paso}>
                  <line
                    x1={EJE_IZQUIERDO}
                    x2={EJE_DERECHO}
                    y1={y}
                    y2={y}
                    stroke="#e4e4e7"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={EJE_IZQUIERDO - 10}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-zinc-500"
                    fontSize="12"
                  >
                    {formatearPesosAbreviados(valor)}
                  </text>
                </g>
              );
            })}

            {puntosActuales.length > 0 && (
              <path
                d={crearRuta(puntosActuales)}
                fill="none"
                stroke="#4f46e5"
                strokeWidth="3"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            )}
            {comparar && puntosAnteriores.length > 0 && (
              <path
                d={crearRuta(puntosAnteriores)}
                fill="none"
                stroke="#0f766e"
                strokeWidth="3"
                strokeDasharray="8 6"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            )}

            {filas.map((fila, indice) => {
              const punto = puntosActuales[indice];
              return (
                <g
                  key={fila.fecha}
                  role="button"
                  tabIndex={0}
                  aria-label={`${formatearFechaISO(fila.fecha, datos.granularidad)}: ${formatearMoneda(fila.ventas)}${fila.ventasAnterior === null ? '' : `; período anterior ${formatearMoneda(fila.ventasAnterior)}`}`}
                  onFocus={() => setIndiceActivo(indice)}
                  onBlur={() => setIndiceActivo(null)}
                  onPointerEnter={() => setIndiceActivo(indice)}
                  className="cursor-pointer outline-none"
                >
                  <circle
                    cx={punto.x}
                    cy={punto.y}
                    r="10"
                    fill="transparent"
                  />
                  <circle
                    cx={punto.x}
                    cy={punto.y}
                    r={indiceActivo === indice ? 5 : 3}
                    fill="#4f46e5"
                  />
                  {fila.ventasAnterior !== null && (
                    <circle
                      cx={punto.x}
                      cy={yDe(fila.ventasAnterior)}
                      r={indiceActivo === indice ? 5 : 3}
                      fill="#0f766e"
                    />
                  )}
                </g>
              );
            })}

            {indicesEjeX.map((indice) => (
              <text
                key={`${filas[indice].fecha}-${indice}`}
                x={xDe(indice)}
                y={EJE_INFERIOR + 24}
                textAnchor="middle"
                className="fill-zinc-500"
                fontSize="12"
              >
                {formatearFechaISO(filas[indice].fecha, datos.granularidad)}
              </text>
            ))}
          </svg>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-zinc-700" aria-label="Leyenda">
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="h-0.5 w-5 bg-indigo-600" />
            Línea continua: período actual
          </span>
          {comparar && datos.anterior && (
            <span className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="w-5 border-t-2 border-dashed border-teal-700" />
              Línea punteada: período anterior
            </span>
          )}
        </div>
        {filaActiva && (
          <p role="status" className="text-sm text-zinc-700">
            {formatearFechaISO(filaActiva.fecha, datos.granularidad)}:
            {' '}{formatearMoneda(filaActiva.ventas)}
            {filaActiva.ventasAnterior !== null && (
              <> · Período anterior: {formatearMoneda(filaActiva.ventasAnterior)}</>
            )}
          </p>
        )}

        <details>
          <summary className="w-fit cursor-pointer text-sm font-medium text-indigo-700 underline underline-offset-2">
            Ver datos
          </summary>
          <div className="mt-3">
            <Table
              columns={columnas}
              data={filas}
              getRowKey={(fila) => fila.fecha}
              caption="Datos de ventas por tramo"
              emptyMessage="No hay datos de ventas para este período."
            />
          </div>
        </details>
      </Card>
    </section>
  );
}
