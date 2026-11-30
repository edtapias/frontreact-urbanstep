import { isAxiosError } from "axios";
import { crearClienteApi } from "../lib/api";

const soporteApi = crearClienteApi("/api/soporte");

export interface ConsultaSoporte {
  clienteId?: number;
  nombre: string;
  correo: string;
  asunto: string;
  mensaje: string;
  categoria: string;
}

export interface SolicitudSoporte extends Omit<ConsultaSoporte, "clienteId"> {
  id: number;
  clienteId?: number | null;
  estado: string;
  fechaCreacion: string;
  fechaActualizacion?: string | null;
}

export interface RespuestaSoporte {
  id: number;
  administradorId?: number | null;
  mensaje: string;
  fechaRespuesta?: string | null;
  solicitud?: SolicitudSoporte;
}

/** Presenta errores del servicio sin confundirlos con una bandeja vacía. */
export function mensajeErrorSoporte(error: unknown, defecto: string): string {
  if (isAxiosError<string | { message?: string; error?: string }>(error)) {
    if (error.response?.status === 403) return "No tienes permisos para acceder a esta operación de soporte.";
    const datos = error.response?.data;
    if (typeof datos === "string" && datos.trim()) return datos;
    if (datos && typeof datos === "object") return datos.message || datos.error || defecto;
  }
  return error instanceof Error ? error.message : defecto;
}

const soporteService = {
  /** Envía una consulta al servicio existente mediante el Gateway. */
  async crear(datos: ConsultaSoporte): Promise<SolicitudSoporte> {
    const respuesta = await soporteApi.post<SolicitudSoporte>("/solicitudes", datos);
    return respuesta.data;
  },

  /** Consulta la bandeja administrativa con el JWT y permite cancelar solicitudes al salir. */
  async listarAdmin(signal?: AbortSignal): Promise<SolicitudSoporte[]> {
    const respuesta = await soporteApi.get<SolicitudSoporte[]>("/admin/solicitudes", { signal });
    if (!Array.isArray(respuesta.data)) throw new Error("El servicio de soporte devolvió una lista no válida.");
    return respuesta.data;
  },

  /** Recupera las respuestas guardadas de una consulta sin modificarla. */
  async listarRespuestas(id: number, signal?: AbortSignal): Promise<RespuestaSoporte[]> {
    const respuesta = await soporteApi.get<RespuestaSoporte[]>(`/solicitudes/${id}/respuestas`, { signal });
    if (!Array.isArray(respuesta.data)) throw new Error("El servicio devolvió un historial de respuestas no válido.");
    return respuesta.data;
  },

  /** Guarda una respuesta; el servidor obtiene la identidad administrativa desde el JWT. */
  async responder(id: number, mensaje: string): Promise<RespuestaSoporte> {
    const respuesta = await soporteApi.post<RespuestaSoporte>(`/admin/solicitudes/${id}/respuestas`, { mensaje });
    return respuesta.data;
  },
};

export default soporteService;
