import type { PageMeta } from '@/types/api';

export type PeriodoEstadistica =
  | 'hoy'
  | 'ultimos_7_dias'
  | 'ultimos_30_dias'
  | 'mes_actual'
  | 'mes_anterior'
  | 'ultimos_3_meses'
  | 'anio_actual'
  | 'personalizado';

export type PeriodoPreset = Exclude<PeriodoEstadistica, 'personalizado'>;

export type ConsultaPeriodo =
  | { periodo: PeriodoPreset }
  | { periodo: 'personalizado'; desde: string; hasta: string };

export type GranularidadSerie = 'dia' | 'semana' | 'mes';
export type PeriodoMisVentas = 'hoy' | 'ultimos_7_dias' | 'mes_actual';

export interface Recaudacion {
  desde: string;
  hasta: string;
  totalRecaudado: number;
}

export interface MisVentas {
  cantidadVentas: number;
  totalVendido: number;
  ticketPromedio: number;
  unidadesVendidas: number;
  ultimaVenta: string | null;
}

export interface ResumenPeriodo {
  desdeISO: string;
  hastaISO: string;
  dias: number;
}

export interface MetricasResumen {
  ventas: number;
  cantidadVentas: number;
  unidades: number;
  ticketPromedio: number;
  ganancia: number;
  margenPorcentaje: number;
  coberturaCosto: number;
}

export interface VariacionResumen {
  ventas: number | null;
  cantidadVentas: number | null;
  unidades: number | null;
  ticketPromedio: number | null;
  ganancia: number | null;
}

export interface ResumenEstadisticas {
  periodo: ResumenPeriodo;
  actual: MetricasResumen;
  anterior: MetricasResumen;
  variacion: VariacionResumen;
}

export interface PuntoSerie {
  fecha: string;
  ventas: number;
  cantidadVentas: number;
  ganancia: number;
}

export interface SerieEstadisticas {
  granularidad: GranularidadSerie;
  puntos: PuntoSerie[];
  anterior?: PuntoSerie[];
}

export interface VentaPorCategoria {
  categoriaId: number;
  nombre: string;
  ventas: number;
  unidades: number;
  ganancia: number;
  porcentaje: number;
}

export type MetodoPagoEstadistica = 'EFECTIVO' | 'TRANSFERENCIA' | 'TARJETA';

export interface VentaPorMetodoPago {
  metodoPago: MetodoPagoEstadistica;
  cantidadVentas: number;
  ventas: number;
  porcentaje: number;
}

export interface ActividadPorDia {
  dia: number;
  nombre: string;
  cantidadVentas: number;
  ventas: number;
}

export interface ActividadPorHora {
  hora: number;
  cantidadVentas: number;
  ventas: number;
}

export interface ActividadEstadisticas {
  porDiaSemana: ActividadPorDia[];
  porHora: ActividadPorHora[];
}

export type OrdenProductosEstadisticas =
  | 'mas_vendidos'
  | 'mayor_facturacion'
  | 'menos_vendidos';

export type ProductosEstadisticasQuery = ConsultaPeriodo & {
  orden?: OrdenProductosEstadisticas;
  limite?: number;
  page?: number;
  limit?: number;
};

export interface ProductoEstadistica {
  productoId: number;
  nombre: string;
  categoria: string;
  unidades: number;
  ventas: number;
  ganancia: number;
  stock: number;
}

export interface ProductoSinMovimiento {
  productoId: number;
  nombre: string;
  stock: number;
  valorStock: number;
  ultimaVenta: string | null;
  diasSinVenta: number | null;
}

export interface ResumenSinMovimiento {
  totalProductos: number;
  valorTotalStock: number;
}

export interface ProductosSinMovimientoPagina {
  data: ProductoSinMovimiento[];
  meta: PageMeta;
  resumen: ResumenSinMovimiento;
}

export interface ProductosEstadisticasPagina {
  data: ProductoEstadistica[];
  meta: PageMeta;
}

export interface ProductoMayorStock {
  productoId: number;
  nombre: string;
  stock: number;
  valorCosto: number;
}

export interface InventarioEstadisticas {
  totalProductos: number;
  normales: number;
  bajos: number;
  sinStock: number;
  valorCosto: number;
  valorVenta: number;
  margenPotencial: number;
  mayorStock: ProductoMayorStock[];
}

export type OrdenInventarioProductos =
  | 'mayor_valor'
  | 'mayor_stock'
  | 'stock_bajo'
  | 'sin_stock';

export interface ProductoInventario {
  productoId: number;
  nombre: string;
  categoria: string;
  stock: number;
  stockMinimo: number;
  valorCosto: number;
  valorVenta: number;
}

export interface InventarioProductosPagina {
  data: ProductoInventario[];
  meta: PageMeta;
}

export interface VendedorEstadistica {
  id: number;
  nombre: string;
  rol: 'ADMIN' | 'VENDEDOR';
  activo: boolean;
}

export interface VentaPorVendedorFila {
  vendedor: VendedorEstadistica | null;
  cantidadVentas: number;
  totalVendido: number;
  unidadesVendidas: number;
  ganancia: number;
  ticketPromedio: number;
  anuladas: { cantidad: number; total: number };
  ultimaVenta: string | null;
}

export interface VentasPorVendedorTotales {
  cantidadVentas: number;
  totalVendido: number;
  unidadesVendidas: number;
  ganancia: number;
  ticketPromedio: number;
  anuladas: { cantidad: number; total: number };
}

export interface VentasPorVendedor {
  desde: string;
  hasta: string;
  filas: VentaPorVendedorFila[];
  totales: VentasPorVendedorTotales;
}

export interface RangoFechasEstadisticas {
  desde?: string;
  hasta?: string;
}

export type SerieEstadisticasQuery = ConsultaPeriodo & {
  granularidad?: GranularidadSerie;
  comparar?: boolean;
};
