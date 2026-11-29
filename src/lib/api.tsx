import axios, { type InternalAxiosRequestConfig } from "axios";
import { cerrarSesion, getToken, tokenExpirado } from "./auth";

const esRutaPublica = (url: string) =>
  /\/usuarios\/(login|registro)\/?(?:\?|$)/.test(url);

let redirigiendo = false;

function sesionExpirada(): void {
  cerrarSesion();
  if (!redirigiendo && window.location.pathname !== "/login") {
    redirigiendo = true;
    window.location.assign("/login?expirada=1");
  }
}

function obtenerTokenPeticion(url: string): string | null {
  // El login y el registro no deben llevar credenciales de una sesión anterior.
  if (esRutaPublica(url)) return null;
  const token = getToken();
  if (token && tokenExpirado(token)) {
    sesionExpirada();
    throw new Error("Tu sesión ha caducado. Inicia sesión de nuevo.");
  }
  return token;
}

export function crearClienteApi(baseURL: string, headers: Record<string, string> = {}) {
  const cliente = axios.create({
    baseURL,
    headers: { "Content-Type": "application/json", Accept: "application/json", ...headers },
    timeout: 15000,
  });

  cliente.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    const url = `${config.baseURL ?? ""}${config.url ?? ""}`;
    const token = obtenerTokenPeticion(url);
    if (token) config.headers.set("Authorization", `Bearer ${token}`);
    return config;
  });

  cliente.interceptors.response.use(
    (respuesta) => respuesta,
    (error: unknown) => {
      if (axios.isAxiosError(error) && error.response?.status === 401 && error.config) {
        const url = `${error.config.baseURL ?? ""}${error.config.url ?? ""}`;
        if (!esRutaPublica(url)) sesionExpirada();
      }
      return Promise.reject(error);
    }
  );
  return cliente;
}

/** Mismas credenciales y tratamiento de 401 para los servicios basados en fetch. */
export async function apiFetch(url: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  const token = obtenerTokenPeticion(url);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (!headers.has("Content-Type") && typeof init.body === "string") {
    headers.set("Content-Type", "application/json");
  }
  const respuesta = await fetch(url, { ...init, headers });
  if (respuesta.status === 401 && !esRutaPublica(url)) sesionExpirada();
  return respuesta;
}
