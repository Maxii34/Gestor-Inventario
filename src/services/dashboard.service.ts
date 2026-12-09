import { apiRequest } from '@/lib/api/client';
import type { ApiListResponse } from '@/types/api';
import type { DatosDashboard, EstadoVentaReciente, VentaReciente } from '@/types/dashboard';

interface BackendVenta {
  id: number;
  total: number | string;
  metodoPago: string;
  estado: string;
  detalles?: {
    cantidad: number;
    productoId: number;
    producto?: { nombre: string } | null;
  }[];
  fecha: string;
}

const VENTAS_RECIENTES_LIMIT = 5;

const ESTADO_VENTA: Record<string, EstadoVentaReciente> = {
  PENDIENTE: 'Pendiente',
  COMPLETADA: 'Pagada',
  ANULADA: 'Cancelada',
  RECHAZADA: 'Rechazada',
};

function toNumber(value: number | string): number {
  const parsed = typeof value === 'string' ? Number(value) : value;
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatoMoneda(value: number | string): string {
  return `$${toNumber(value).toLocaleString('es-AR')}`;
}

function formatoFecha(iso: string): string {
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return iso;
  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(fecha);
}

export async function getDatosDashboard(): Promise<DatosDashboard> {
  const ventas = await apiRequest<ApiListResponse<BackendVenta>>(
    `/ventas?page=1&limit=${VENTAS_RECIENTES_LIMIT}`,
    { auth: true },
  );

  const ventasRecientes: VentaReciente[] = ventas.data.map((venta) => ({
    id: String(venta.id),
    venta: `#${venta.id}`,
    producto: venta.detalles?.length
      ? venta.detalles
          .map(
            (detalle) =>
              detalle.producto?.nombre ?? `Producto #${detalle.productoId}`,
          )
          .join(', ')
      : '—',
    fecha: formatoFecha(venta.fecha),
    total: formatoMoneda(venta.total),
    estado: ESTADO_VENTA[venta.estado] ?? 'Pendiente',
  }));

  return { ventasRecientes };
}
