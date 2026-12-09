'use client';

import { useState } from 'react';
import { Card, PageHeader, SelectorPeriodo } from '@/components';
import {
  EvolucionVentasSection,
  InventarioEstadisticasSection,
  ProductosEstadisticasSection,
  ProductosSinMovimientoSection,
  ResumenEstadisticasSection,
} from '@/components/estadisticas';
import type { ConsultaPeriodo } from '@/types/estadisticas';

function fechaLocalISO(fecha: Date): string {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

function obtenerPeriodoInicial(): ConsultaPeriodo {
  const hoy = new Date();
  return {
    periodo: 'personalizado',
    desde: fechaLocalISO(
      new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - 6),
    ),
    hasta: fechaLocalISO(hoy),
  };
}

export default function EstadisticasPage() {
  const [periodo, setPeriodo] = useState<ConsultaPeriodo>(obtenerPeriodoInicial);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Estadísticas"
        description="Resumen, evolución y rendimiento de las ventas del negocio."
      />

      <Card bodyClassName="p-4">
        <SelectorPeriodo value={periodo} onChange={setPeriodo} />
      </Card>

      <ResumenEstadisticasSection periodo={periodo} />
      <EvolucionVentasSection periodo={periodo} />
      <ProductosEstadisticasSection periodo={periodo} />
      <ProductosSinMovimientoSection periodo={periodo} />
      <InventarioEstadisticasSection periodo={periodo} />
    </div>
  );
}
