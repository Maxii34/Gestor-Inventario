import { apiRequest } from '@/lib/api/client';
import type { ApiListResponse, ApiSuccess } from '@/types/api';
import type {
  ActividadEstadisticas,
  ConsultaPeriodo,
  InventarioEstadisticas,
  InventarioProductosPagina,
  MisVentas,
  OrdenInventarioProductos,
  ProductoEstadistica,
  ProductoInventario,
  ProductoSinMovimiento,
  ProductosEstadisticasPagina,
  ProductosEstadisticasQuery,
  ProductosSinMovimientoPagina,
  Recaudacion,
  RangoFechasEstadisticas,
  ResumenEstadisticas,
  SerieEstadisticas,
  SerieEstadisticasQuery,
  PeriodoMisVentas,
  VentaPorCategoria,
  VentaPorMetodoPago,
  VentasPorVendedor,
} from '@/types/estadisticas';

export type {
  ActividadEstadisticas,
  ConsultaPeriodo,
  GranularidadSerie,
  InventarioEstadisticas,
  InventarioProductosPagina,
  MetricasResumen,
  MisVentas,
  OrdenInventarioProductos,
  OrdenProductosEstadisticas,
  PeriodoEstadistica,
  PeriodoMisVentas,
  PeriodoPreset,
  ProductoEstadistica,
  ProductoInventario,
  ProductoMayorStock,
  ProductoSinMovimiento,
  ProductosEstadisticasPagina,
  ProductosEstadisticasQuery,
  ProductosSinMovimientoPagina,
  PuntoSerie,
  Recaudacion,
  RangoFechasEstadisticas,
  ResumenEstadisticas,
  ResumenPeriodo,
  ResumenSinMovimiento,
  SerieEstadisticas,
  SerieEstadisticasQuery,
  VariacionResumen,
  VendedorEstadistica,
  VentaPorCategoria,
  VentaPorMetodoPago,
  VentaPorVendedorFila,
  VentasPorVendedor,
  VentasPorVendedorTotales,
} from '@/types/estadisticas';

function parametrosPeriodo(query: ConsultaPeriodo): URLSearchParams {
  const params = new URLSearchParams({ periodo: query.periodo });
  if (query.periodo === 'personalizado') {
    params.set('desde', query.desde);
    params.set('hasta', query.hasta);
  }
  return params;
}

export async function obtenerRecaudacion(desde: string, hasta: string): Promise<Recaudacion> {
  const params = new URLSearchParams({ desde, hasta });
  const response = await apiRequest<ApiSuccess<Recaudacion>>(
    `/estadisticas/recaudacion?${params.toString()}`,
    { auth: true },
  );
  return response.data;
}

export async function obtenerResumenEstadisticas(
  query: ConsultaPeriodo,
): Promise<ResumenEstadisticas> {
  const response = await apiRequest<ApiSuccess<ResumenEstadisticas>>(
    `/estadisticas/resumen?${parametrosPeriodo(query).toString()}`,
    { auth: true },
  );
  return response.data;
}

export async function obtenerSerieEstadisticas(
  query: SerieEstadisticasQuery,
): Promise<SerieEstadisticas> {
  const params = parametrosPeriodo(query);
  if (query.granularidad) params.set('granularidad', query.granularidad);
  if (query.comparar !== undefined) params.set('comparar', String(query.comparar));
  const response = await apiRequest<ApiSuccess<SerieEstadisticas>>(
    `/estadisticas/serie?${params.toString()}`,
    { auth: true },
  );
  return response.data;
}

export async function obtenerVentasPorCategoria(
  query: ConsultaPeriodo,
): Promise<VentaPorCategoria[]> {
  const response = await apiRequest<ApiSuccess<VentaPorCategoria[]>>(
    `/estadisticas/por-categoria?${parametrosPeriodo(query).toString()}`,
    { auth: true },
  );
  return response.data;
}

export async function obtenerVentasPorMetodoPago(
  query: ConsultaPeriodo,
): Promise<VentaPorMetodoPago[]> {
  const response = await apiRequest<ApiSuccess<VentaPorMetodoPago[]>>(
    `/estadisticas/por-metodo-pago?${parametrosPeriodo(query).toString()}`,
    { auth: true },
  );
  return response.data;
}

export async function obtenerActividadEstadisticas(
  query: ConsultaPeriodo,
): Promise<ActividadEstadisticas> {
  const response = await apiRequest<ApiSuccess<ActividadEstadisticas>>(
    `/estadisticas/actividad?${parametrosPeriodo(query).toString()}`,
    { auth: true },
  );
  return response.data;
}

export async function obtenerProductosEstadisticas(
  query: ProductosEstadisticasQuery,
): Promise<ProductosEstadisticasPagina> {
  const params = parametrosPeriodo(query);
  if (query.orden) params.set('orden', query.orden);
  if (query.limite !== undefined) params.set('limite', String(query.limite));
  if (query.page !== undefined) params.set('page', String(query.page));
  if (query.limit !== undefined) params.set('limit', String(query.limit));
  const response = await apiRequest<ApiListResponse<ProductoEstadistica>>(
    `/estadisticas/productos?${params.toString()}`,
    { auth: true },
  );
  return { data: response.data, meta: response.meta };
}

export async function obtenerProductosSinMovimiento(
  opciones: { dias?: number; page?: number; limit?: number } = {},
): Promise<ProductosSinMovimientoPagina> {
  const params = new URLSearchParams();
  if (opciones.dias !== undefined) params.set('dias', String(opciones.dias));
  if (opciones.page !== undefined) params.set('page', String(opciones.page));
  if (opciones.limit !== undefined) params.set('limit', String(opciones.limit));
  const search = params.toString();
  const query = search ? `?${search}` : '';
  const response = await apiRequest<
    ApiListResponse<ProductoSinMovimiento> & {
      resumen: ProductosSinMovimientoPagina['resumen'];
    }
  >(`/estadisticas/sin-movimiento${query}`, { auth: true });
  return {
    data: response.data,
    meta: response.meta,
    resumen: response.resumen,
  };
}

export async function obtenerInventarioProductos(
  orden: OrdenInventarioProductos,
  page = 1,
  limit = 10,
): Promise<InventarioProductosPagina> {
  const params = new URLSearchParams({
    orden,
    page: String(page),
    limit: String(limit),
  });
  const response = await apiRequest<ApiListResponse<ProductoInventario>>(
    `/estadisticas/inventario/productos?${params.toString()}`,
    { auth: true },
  );
  return { data: response.data, meta: response.meta };
}

export async function obtenerEstadisticasInventario(): Promise<InventarioEstadisticas> {
  const response = await apiRequest<ApiSuccess<InventarioEstadisticas>>(
    '/estadisticas/inventario',
    { auth: true },
  );
  return response.data;
}

export async function obtenerVentasPorVendedor(
  rango: RangoFechasEstadisticas = {},
): Promise<VentasPorVendedor> {
  const params = new URLSearchParams();
  if (rango.desde) params.set('desde', rango.desde);
  if (rango.hasta) params.set('hasta', rango.hasta);
  const search = params.toString();
  const query = search ? `?${search}` : '';
  const response = await apiRequest<ApiSuccess<VentasPorVendedor>>(
    `/estadisticas/vendedores${query}`,
    { auth: true },
  );
  return response.data;
}

export async function obtenerMisVentas(periodo: PeriodoMisVentas): Promise<MisVentas> {
  const params = new URLSearchParams({ periodo });
  const response = await apiRequest<ApiSuccess<MisVentas>>(
    `/estadisticas/mis-ventas?${params.toString()}`,
    { auth: true },
  );
  return response.data;
}
