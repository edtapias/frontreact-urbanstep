/** Comunica la interfaz con las operaciones del backend mediante el Gateway. */

import { crearClienteApi } from "../lib/api";

const enviosApi = crearClienteApi("/api/envios");

export interface Envio {
  id: number;
  pedidoId: number;
  metodoEnvio: string;
  region: string;
  comuna: string;
  direccionCompleta: string;
  referencias: string;
  costo: number;
  courier: string | null;
  trackingNumber: string | null;
  estado: string;
  incidencias: string | null;
  fechaActualizacion: string;
}

export interface CotizacionEnvio {
  [key: string]: unknown;
}

export interface CrearEnvioDTO {
  pedidoId: number;
  metodoEnvio: "DOMICILIO" | "RETIRO_TIENDA";
  region?: string;
  comuna?: string;
  direccionCompleta?: string;
  referencias?: string;
  costo: number;
}

export interface TrackingDTO {
  courier: string;
  trackingNumber: string;
}

export interface ActualizarEstadoDTO {
  estado: string;
  incidencia?: string;
}

const EnviosService = {
  /** Solicita el costo de envío para el destino indicado. */
  cotizar: async (
    region: string,
    comuna: string
  ): Promise<CotizacionEnvio> => {
    const { data } = await enviosApi.get("/cotizar", {
      params: { region, comuna },
    });

    return data;
  },

  /** Valida y registra los datos enviados. */
  registrar: async (envio: CrearEnvioDTO): Promise<Envio> => {
    const { data } = await enviosApi.post("", envio);
    return data;
  },

  /** Consulta el envío asociado al pedido indicado. */
  consultarPorPedido: async (pedidoId: number): Promise<Envio> => {
    const { data } = await enviosApi.get(`/pedido/${pedidoId}`);
    return data;
  },

  /** Guarda el transportista y el número de seguimiento del envío. */
  asignarTracking: async (
    id: number,
    datos: TrackingDTO
  ): Promise<Envio> => {
    const { data } = await enviosApi.patch(`/${id}/tracking`, datos);
    return data;
  },

  /** Guarda el nuevo estado del registro indicado. */
  actualizarEstado: async (
    id: number,
    datos: ActualizarEstadoDTO
  ): Promise<Envio> => {
    const { data } = await enviosApi.patch(`/${id}/estado`, datos);
    return data;
  },

  /** Solicita la etiqueta del envío. */
  generarEtiqueta: async (
    id: number
  ): Promise<{ mensaje: string; url_descarga: string }> => {
    const { data } = await enviosApi.get(`/${id}/etiqueta`);
    return data;
  },
};

export default EnviosService;
