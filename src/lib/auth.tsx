/** Lectura y escritura centralizada de la sesión JWT. */
export const TOKEN_KEY = "token";
export const USER_KEY = "usuario";
export const EVENTO_SESION_CAMBIADA = "auth:sesion-cambiada";

export interface DatosSesion {
  id?: number;
  nombre?: string;
  rol?: string;
  token?: string;
}

export function getUsuario<T = DatosSesion>(): T | null {
  try {
    const guardado = localStorage.getItem(USER_KEY);
    return guardado ? JSON.parse(guardado) as T : null;
  } catch {
    return null;
  }
}

export function getToken(): string | null {
  const token = localStorage.getItem(TOKEN_KEY) || getUsuario()?.token;
  return typeof token === "string" && token.trim() ? token.trim() : null;
}

/** Solo comprueba la caducidad local; la firma la valida el backend. */
export function tokenExpirado(token: string | null = getToken()): boolean {
  if (!token) return true;
  try {
    const partes = token.split(".");
    if (partes.length !== 3) return true;
    const payload = partes[1].replace(/-/g, "+").replace(/_/g, "/");
    const claims = JSON.parse(atob(payload)) as { exp?: number };
    return typeof claims.exp !== "number" || !Number.isFinite(claims.exp) ||
      claims.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

export function guardarSesion<T extends object>(datos: T & { token: string }): void {
  // Nunca reutilizar el token de una cuenta anterior al iniciar sesión.
  if (typeof datos.token !== "string" || tokenExpirado(datos.token)) {
    cerrarSesion();
    throw new Error("El servidor no devolvió un token JWT válido. Inicia sesión de nuevo.");
  }
  const token = datos.token.trim();
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify({ ...datos, token }));
  window.dispatchEvent(new Event(EVENTO_SESION_CAMBIADA));
}

export function guardarUsuario<T extends object>(usuario: T): void {
  const token = getToken();
  if (tokenExpirado(token)) {
    cerrarSesion();
    return;
  }
  localStorage.setItem(USER_KEY, JSON.stringify({ ...usuario, token }));
  window.dispatchEvent(new Event(EVENTO_SESION_CAMBIADA));
}

export function cerrarSesion(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event(EVENTO_SESION_CAMBIADA));
}

export function escucharCierreSesion(callback: () => void): () => void {
  window.addEventListener(EVENTO_SESION_CAMBIADA, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENTO_SESION_CAMBIADA, callback);
    window.removeEventListener("storage", callback);
  };
}
