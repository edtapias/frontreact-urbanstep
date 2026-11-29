/** Comunica la interfaz con las operaciones del backend mediante el Gateway. */

import { crearClienteApi } from "../lib/api";

const reportesApi = crearClienteApi("/api/reportes");

export interface ReporteVentas {
  inicio: string;
  fin: string;
  cantidadPedidos: number;
  ingresosTotales: number;
}

export interface ReportePedido {
  id: number;
  clienteId?: number;
  fechaCreacion: string;
  estado: string;
  total: number;
}

export interface ReporteInventario {
  id: number;
  nombre: string;
  stock: number;
  precio?: number;
  categoria?: string;
}

export interface ProductoVendido {
  id?: number;
  nombre?: string;
  cantidadVendida?: number;
  totalVendido?: number;
}

const ReportesService = {
  /** Consulta las ventas del período seleccionado. */
  obtenerVentas: async (inicio: string, fin: string): Promise<ReporteVentas> => {
    const { data } = await reportesApi.get("/ventas", {
      params: { inicio, fin },
    });
    return data;
  },

  /** Consulta los pedidos del período seleccionado. */
  obtenerPedidos: async (inicio: string, fin: string): Promise<ReportePedido[]> => {
    const { data } = await reportesApi.get("/pedidos", {
      params: { inicio, fin },
    });
    return data;
  },

  /** Consulta el resumen de pedidos agrupados por estado. */
  obtenerEstadosPedidos: async (): Promise<Record<string, number>> => {
    const { data } = await reportesApi.get("/estados-pedidos");
    return data;
  },

  /** Consulta el reporte actual de existencias. */
  obtenerInventario: async (): Promise<ReporteInventario[]> => {
    const { data } = await reportesApi.get("/inventario");
    return data;
  },

  /** Consulta los productos con pocas unidades disponibles. */
  obtenerBajoStock: async (minimo: number = 5): Promise<ReporteInventario[]> => {
    const { data } = await reportesApi.get("/bajo-stock", {
      params: { minimo },
    });
    return data;
  },

  /** Consulta los productos con más unidades vendidas. */
  obtenerProductosMasVendidos: async (
    inicio: string,
    fin: string
  ): Promise<ProductoVendido[]> => {
    const { data } = await reportesApi.get("/productos-mas-vendidos", {
      params: { inicio, fin },
    });
    return data;
  },
};

export default ReportesService;
