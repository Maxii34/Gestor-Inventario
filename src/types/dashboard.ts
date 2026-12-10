export type EstadoVentaReciente = 'Pagada' | 'Pendiente' | 'Cancelada' | 'Rechazada';

export interface VentaReciente {
  id: string;
  venta: string;
  producto: string;
  fecha: string;
  total: string;
  estado: EstadoVentaReciente;
}

export interface DatosDashboard {
  ventasRecientes: VentaReciente[];
}
