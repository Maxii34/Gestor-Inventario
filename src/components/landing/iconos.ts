import type { IconType } from 'react-icons';
import {
  LuBell,
  LuBoxes,
  LuCalculator,
  LuChartBar,
  LuDatabase,
  LuGlobe,
  LuPackage,
  LuScanBarcode,
  LuShoppingCart,
  LuUndo2,
  LuUpload,
  LuUsers,
} from 'react-icons/lu';
import type { FuncionalidadIcono } from '@/content/site';

export const ICONOS_FUNCIONALIDADES: Record<FuncionalidadIcono, IconType> = {
  productos: LuPackage,
  stock: LuBoxes,
  ventas: LuShoppingCart,
  anulacion: LuUndo2,
  costo: LuCalculator,
  codigo: LuScanBarcode,
  estadisticas: LuChartBar,
  equipo: LuUsers,
  suscripcion: LuBell,
  datos: LuDatabase,
  carga: LuUpload,
  acceso: LuGlobe,
};
