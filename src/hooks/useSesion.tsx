import { useSyncExternalStore } from "react";
import {
  cerrarSesion,
  escucharCierreSesion,
  getToken,
  getUsuario,
  tokenExpirado,
  USER_KEY,
} from "../lib/auth";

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

const leerSesion = () => tokenExpirado() ? null : localStorage.getItem(USER_KEY);

export function useSesion() {
  const sesion = useSyncExternalStore(suscribir, leerSesion, () => null);
  return sesion ? getUsuario() : null;
}
