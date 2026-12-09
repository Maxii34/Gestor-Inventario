'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useAutoRefresh } from '@/hooks/useAutoRefresh';
import type { PageMeta } from '@/types/api';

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

export interface ResultadoPaginado<T> {
  data: T[];
  meta: PageMeta;
}

export interface SeccionPaginadaState<TResultado> {
  datos: TResultado | null;
  pagina: number;
  totalPaginas: number;
  total: number;
  cargando: boolean;
  error: string | null;
  irAPagina: (pagina: number) => void;
  ultimaActualizacion: Date | null;
  actualizando: boolean;
  hayError: boolean;
  refrescar: () => Promise<void>;
}

export function useSeccionPaginada<
  TFila,
  TResultado extends ResultadoPaginado<TFila>,
>(
  cargarDatos: (pagina: number) => Promise<TResultado>,
  clave: string,
): SeccionPaginadaState<TResultado> {
  const [datos, setDatos] = useState<TResultado | null>(null);
  const [pagina, setPagina] = useState(1);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const cargarRef = useRef(cargarDatos);
  const secuenciaRef = useRef(0);
  const paginaRef = useRef(1);
  const paginaOkRef = useRef(1);

  useEffect(() => {
    cargarRef.current = cargarDatos;
  }, [cargarDatos]);

  useEffect(() => {
    paginaRef.current = pagina;
  }, [pagina]);

  const aplicarPagina = useCallback((nuevaPagina: number): void => {
    paginaRef.current = nuevaPagina;
    setPagina(nuevaPagina);
  }, []);

  const cargar = useCallback(
    async (
      paginaObjetivo: number,
      modo: 'inicial' | 'cambio' | 'refresco',
    ): Promise<void> => {
      const secuencia = ++secuenciaRef.current;
      if (modo === 'inicial') {
        setDatos(null);
        setError(null);
        aplicarPagina(1);
      } else if (modo === 'cambio') {
        aplicarPagina(paginaObjetivo);
        setError(null);
      }
      setCargando(true);

      try {
        let resultado = await cargarRef.current(paginaObjetivo);
        if (secuencia !== secuenciaRef.current) return;

        const totalPaginas = Math.max(1, resultado.meta.totalPaginas ?? 1);
        if (paginaObjetivo > totalPaginas) {
          aplicarPagina(totalPaginas);
          resultado = await cargarRef.current(totalPaginas);
          if (secuencia !== secuenciaRef.current) return;
        }

        const paginaFinal = Math.max(1, resultado.meta.page ?? 1);
        aplicarPagina(paginaFinal);
        paginaOkRef.current = paginaFinal;
        setDatos(resultado);
        setError(null);
      } catch (fallo) {
        if (secuencia !== secuenciaRef.current) return;
        setError(mensajeDeError(fallo));
        if (modo === 'cambio') aplicarPagina(paginaOkRef.current);
        throw fallo;
      } finally {
        if (secuencia === secuenciaRef.current) setCargando(false);
      }
    },
    [aplicarPagina],
  );

  const refrescarActual = useCallback(
    () => cargar(paginaRef.current, 'refresco'),
    [cargar],
  );

  const autoRefresh = useAutoRefresh(refrescarActual, {
    intervaloMs: 300000,
    inactividadMs: 0,
  });

  useEffect(() => {
    let cancelado = false;
    void Promise.resolve().then(() => {
      if (cancelado) return;
      void cargar(1, 'inicial').catch(() => undefined);
    });
    return () => {
      cancelado = true;
      secuenciaRef.current += 1;
    };
  }, [clave, cargar]);

  const irAPagina = useCallback(
    (nuevaPagina: number): void => {
      if (nuevaPagina < 1 || nuevaPagina === paginaRef.current) return;
      void cargar(nuevaPagina, 'cambio').catch(() => undefined);
    },
    [cargar],
  );

  return {
    datos,
    pagina,
    totalPaginas: Math.max(1, datos?.meta.totalPaginas ?? 1),
    total: datos?.meta.total ?? 0,
    cargando,
    error,
    irAPagina,
    ultimaActualizacion: autoRefresh.ultimaActualizacion,
    actualizando: autoRefresh.actualizando,
    hayError: autoRefresh.hayError,
    refrescar: autoRefresh.refrescar,
  };
}
