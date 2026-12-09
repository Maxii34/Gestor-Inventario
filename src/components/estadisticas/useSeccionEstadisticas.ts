'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useAutoRefresh } from '@/hooks/useAutoRefresh';

export interface SeccionEstadisticasState<T> {
  datos: T | null;
  error: string | null;
  cargando: boolean;
  ultimaActualizacion: Date | null;
  actualizando: boolean;
  hayError: boolean;
  refrescar: () => Promise<void>;
}

function mensajeDeError(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'No se pudieron cargar los datos.';
}

export function useSeccionEstadisticas<T>(
  cargarDatos: () => Promise<T>,
  clave: string,
): SeccionEstadisticasState<T> {
  const [datos, setDatos] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const cargarRef = useRef(cargarDatos);
  const secuenciaRef = useRef(0);

  useEffect(() => {
    cargarRef.current = cargarDatos;
  }, [cargarDatos]);

  const cargar = useCallback(async (reiniciar = false): Promise<void> => {
    const secuencia = ++secuenciaRef.current;
    if (reiniciar) {
      setDatos(null);
      setError(null);
    }
    setCargando(true);
    setError(null);
    try {
      const resultado = await cargarRef.current();
      if (secuencia !== secuenciaRef.current) return;
      setDatos(resultado);
    } catch (fallo) {
      if (secuencia !== secuenciaRef.current) return;
      setError(mensajeDeError(fallo));
      throw fallo;
    } finally {
      if (secuencia === secuenciaRef.current) setCargando(false);
    }
  }, []);

  const autoRefresh = useAutoRefresh(cargar, {
    intervaloMs: 300000,
    inactividadMs: 0,
  });

  useEffect(() => {
    let cancelado = false;
    void Promise.resolve().then(() => {
      if (cancelado) return;
      void cargar(true).catch(() => undefined);
    });
    return () => {
      cancelado = true;
      secuenciaRef.current += 1;
    };
  }, [clave, cargar]);

  return {
    datos,
    error,
    cargando,
    ultimaActualizacion: autoRefresh.ultimaActualizacion,
    actualizando: autoRefresh.actualizando,
    hayError: autoRefresh.hayError,
    refrescar: autoRefresh.refrescar,
  };
}
