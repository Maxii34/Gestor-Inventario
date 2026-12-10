import { apiRequest } from '@/lib/api/client';
import type { ApiListResponse, ApiSuccess, PageMeta } from '@/types/api';

export type MetodoPagoBackend = 'EFECTIVO' | 'TRANSFERENCIA' | 'TARJETA';

export type EstadoVentaBackend = 'PENDIENTE' | 'COMPLETADA' | 'ANULADA' | 'RECHAZADA';

export interface BackendVentaCliente {
  id: number;
  nombre: string;
  apellido: string;
}

export interface BackendVentaDetalle {
  id: number;
  cantidad: number;
  precioUnitario: number | string;
  subtotal: number | string;
  costoUnitario?: number | string | null;
  productoId: number;
  producto?: { id: number; nombre: string } | null;
}

export interface BackendVentaUsuario {
  id: number;
  nombre: string;
  rol: 'ADMIN' | 'VENDEDOR';
}

export interface BackendVenta {
  id: number;
  total: number | string;
  metodoPago: MetodoPagoBackend;
  estado: EstadoVentaBackend;
  cliente?: BackendVentaCliente | null;
  detalles?: BackendVentaDetalle[];
  fecha: string;
  vendedor?: BackendVentaUsuario | null;
  anuladoPor?: BackendVentaUsuario | null;
  motivoAnulacion?: string | null;
  fechaAnulacion?: string | null;
}

export interface VentasFiltros {
  page: number;
  limit: number;
  vendedorId?: number;
  desde?: string;
  hasta?: string;
  estado?: EstadoVentaBackend;
  metodoPago?: MetodoPagoBackend;
}

export interface DetalleVentaInput {
  productoId: number;
  cantidad: number;
}

export interface VentaInput {
  clienteId?: number;
  metodoPago: MetodoPagoBackend;
  detalles: DetalleVentaInput[];
}

export interface VentaCreada {
  ventaId: number;
}

export interface VentasPaginadas {
  ventas: BackendVenta[];
  meta: PageMeta;
}

export async function listarVentas(filtros: VentasFiltros): Promise<VentasPaginadas> {
  const params = new URLSearchParams({
    page: String(filtros.page),
    limit: String(filtros.limit),
  });
  if (filtros.vendedorId !== undefined) {
    params.set('vendedorId', String(filtros.vendedorId));
  }
  if (filtros.desde) params.set('desde', filtros.desde);
  if (filtros.hasta) params.set('hasta', filtros.hasta);
  if (filtros.estado) params.set('estado', filtros.estado);
  if (filtros.metodoPago) params.set('metodoPago', filtros.metodoPago);

  const response = await apiRequest<ApiListResponse<BackendVenta>>(
    `/ventas?${params.toString()}`,
    { auth: true },
  );
  return { ventas: response.data, meta: response.meta };
}

export async function obtenerVenta(id: number): Promise<BackendVenta> {
  const response = await apiRequest<ApiSuccess<BackendVenta>>(`/ventas/${id}`, {
    auth: true,
  });
  return response.data;
}

export async function crearVenta(input: VentaInput): Promise<VentaCreada> {
  const response = await apiRequest<ApiSuccess<VentaCreada>>('/ventas', {
    method: 'POST',
    body: input,
    auth: true,
  });
  return response.data;
}

export async function anularVenta(id: number, motivo: string): Promise<BackendVenta> {
  const response = await apiRequest<ApiSuccess<BackendVenta>>(`/ventas/${id}/anular`, {
    method: 'POST',
    body: { motivo },
    auth: true,
  });
  return response.data;
}
