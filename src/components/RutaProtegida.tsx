/** Comprueba la sesión y los roles antes de mostrar una ruta privada. */
import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { useSesion } from "../hooks/useSesion";

/** Comprueba la sesión y los roles antes de mostrar una ruta privada. */
export default function RutaProtegida({
  children,
  administrador = false,
}: { children: ReactNode; administrador?: boolean }) {
  const usuario = useSesion();
  if (!usuario) return <Navigate to="/login" replace />;

  const rol = usuario.rol?.trim().toUpperCase();
  if (administrador && rol !== "ADMIN" && rol !== "ADMINISTRADOR") {
    return <Navigate to="/" replace />;
  }
  return children;
}
