/** Comparte los datos, las acciones y los estados de sesion entre componentes. */
import { useSyncExternalStore } from "react";
import {
  cerrarSesion,
  escucharCierreSesion,
  getToken,
  getUsuario,
  tokenExpirado,
  USER_KEY,
} from "../lib/auth";

/** Escucha cambios de sesión y devuelve cómo dejar de escucharlos. */
function suscribir(callback: () => void) {
  const cancelar = escucharCierreSesion(callback);
  const intervalo = window.setInterval(() => {
    if (getToken() && tokenExpirado()) cerrarSesion();
    callback();
  }, 1000);
  return () => {
    cancelar();
    window.clearInterval(intervalo);
  };
}

/** Lee la sesión almacenada para mantener la vista sincronizada. */
const leerSesion = () => tokenExpirado() ? null : localStorage.getItem(USER_KEY);

/** Comparte los datos, las acciones y los estados de sesion entre componentes. */
export function useSesion() {
  const sesion = useSyncExternalStore(suscribir, leerSesion, () => null);
  return sesion ? getUsuario() : null;
}
