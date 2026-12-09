'use client';

import { useEffect, useState } from 'react';
import { Button, Input, Select, type SelectOption } from '@/components';
import type {
  ConsultaPeriodo,
  PeriodoEstadistica,
} from '@/types/estadisticas';

interface SelectorPeriodoProps {
  value: ConsultaPeriodo;
  onChange: (value: ConsultaPeriodo) => void;
}

const OPCIONES_PERIODO: SelectOption[] = [
  { value: 'hoy', label: 'Hoy' },
  { value: 'ultimos_7_dias', label: 'Últimos 7 días' },
  { value: 'ultimos_30_dias', label: 'Últimos 30 días' },
  { value: 'mes_actual', label: 'Mes actual' },
  { value: 'mes_anterior', label: 'Mes anterior' },
  { value: 'ultimos_3_meses', label: 'Últimos 3 meses' },
  { value: 'anio_actual', label: 'Año actual' },
  { value: 'personalizado', label: 'Personalizado' },
];

function esPeriodoEstadistica(valor: string): valor is PeriodoEstadistica {
  return OPCIONES_PERIODO.some((opcion) => opcion.value === valor);
}

function fechaLocalISO(fecha: Date): string {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

function parsearFechaLocal(valor: string): { anio: number; mes: number; dia: number } | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return null;
  const [anio, mes, dia] = valor.split('-').map(Number);
  const fecha = new Date(anio, mes - 1, dia);
  if (
    fecha.getFullYear() !== anio ||
    fecha.getMonth() !== mes - 1 ||
    fecha.getDate() !== dia
  ) {
    return null;
  }
  return { anio, mes, dia };
}

function mostrarFecha(valor: string): string {
  const partes = parsearFechaLocal(valor);
  if (!partes) return '—';
  return new Intl.DateTimeFormat('es-AR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(partes.anio, partes.mes - 1, partes.dia));
}

function validarRango(desde: string, hasta: string): string | null {
  const fechaDesde = parsearFechaLocal(desde);
  const fechaHasta = parsearFechaLocal(hasta);
  if (!fechaDesde || !fechaHasta) return 'Ingresá dos fechas válidas.';
  if (desde > hasta) return 'La fecha desde no puede ser posterior a hasta.';

  const inicioUTC = Date.UTC(fechaDesde.anio, fechaDesde.mes - 1, fechaDesde.dia);
  const finUTC = Date.UTC(fechaHasta.anio, fechaHasta.mes - 1, fechaHasta.dia);
  const dias = (finUTC - inicioUTC) / 86_400_000;
  if (dias > 366) return 'El rango de fechas no puede superar los 366 días.';
  return null;
}

export function SelectorPeriodo({ value, onChange }: SelectorPeriodoProps) {
  const [periodo, setPeriodo] = useState<PeriodoEstadistica>(value.periodo);
  const [desde, setDesde] = useState(() => {
    if (value.periodo === 'personalizado') return value.desde;
    const hoy = new Date();
    return fechaLocalISO(new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - 6));
  });
  const [hasta, setHasta] = useState(() => (
    value.periodo === 'personalizado' ? value.hasta : fechaLocalISO(new Date())
  ));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelado = false;
    void Promise.resolve().then(() => {
      if (cancelado) return;
      setPeriodo(value.periodo);
      if (value.periodo === 'personalizado') {
        setDesde(value.desde);
        setHasta(value.hasta);
      }
    });
    return () => {
      cancelado = true;
    };
  }, [value]);

  const errorRango =
    periodo === 'personalizado' ? validarRango(desde, hasta) : null;
  const hoy = fechaLocalISO(new Date());

  function cambiarPeriodo(valor: string): void {
    if (!esPeriodoEstadistica(valor)) return;
    const nuevoPeriodo = valor;
    setPeriodo(nuevoPeriodo);
    setError(null);
    if (nuevoPeriodo === 'personalizado') {
      if (value.periodo === 'personalizado') {
        setDesde(value.desde);
        setHasta(value.hasta);
      }
      return;
    }

    onChange({ periodo: nuevoPeriodo });
  }

  function aplicarRango(): void {
    const validacion = validarRango(desde, hasta);
    setError(validacion);
    if (validacion) return;
    onChange({ periodo: 'personalizado', desde, hasta });
  }

  return (
    <div className="grid gap-4 md:grid-cols-[14rem_minmax(0,1fr)] md:items-start">
      <div className="w-full">
        <Select
          label="Período"
          value={periodo}
          options={OPCIONES_PERIODO}
          onChange={(event) => cambiarPeriodo(event.currentTarget.value)}
        />
      </div>
      <div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] xl:items-end">
        <Input
          label="Desde"
          type="date"
          value={desde}
          max={hasta || undefined}
          disabled={periodo !== 'personalizado'}
          onChange={(event) => {
            setDesde(event.currentTarget.value);
            setError(null);
          }}
        />
        <Input
          label="Hasta"
          type="date"
          value={hasta}
          min={desde || undefined}
          max={hoy}
          disabled={periodo !== 'personalizado'}
          onChange={(event) => {
            setHasta(event.currentTarget.value);
            setError(null);
          }}
        />
        <Button
          type="button"
          onClick={aplicarRango}
          disabled={periodo !== 'personalizado' || Boolean(errorRango)}
          className="sm:col-span-2 sm:justify-self-start xl:col-span-1"
        >
          Aplicar
        </Button>
        <p
          className={`text-xs sm:col-span-2 xl:col-span-3 ${
            periodo === 'personalizado' ? 'text-zinc-500' : 'text-zinc-400'
          }`}
          aria-live="polite"
        >
          {mostrarFecha(desde)} — {mostrarFecha(hasta)}
        </p>
      </div>
      {(error || errorRango) && (
        <p role="alert" className="text-sm text-red-700 md:col-span-2">
          {error ?? errorRango}
        </p>
      )}
    </div>
  );
}
