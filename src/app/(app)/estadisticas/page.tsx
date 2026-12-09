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

export default function EstadisticasPage() {
  const [periodo, setPeriodo] = useState<ConsultaPeriodo>({
    periodo: 'ultimos_30_dias',
  });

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
      <ProductosSinMovimientoSection />
      <InventarioEstadisticasSection />
    </div>
  );
}
