/** Comparte los datos, las acciones y los estados de usuarios entre componentes. */

import { useCallback, useEffect, useState } from "react";
import usuariosApi from "../client/api/usuariosApi";

export interface UsuarioAdmin {
  id?: number;
  rut: string;
  nombre: string;
  apellidoPaterno?: string;
  apellidoMaterno?: string;
  correo: string;
  rol?: string;
  activo?: boolean;
}

/** Comparte los datos, las acciones y los estados de usuarios entre componentes. */
export function useUsuarios() {
  const [usuarios, setUsuarios] = useState<UsuarioAdmin[]>([]);
  const [todosUsuarios, setTodosUsuarios] = useState<UsuarioAdmin[]>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  // CARGAR TODOS LOS USUARIOS DESDE EL BACKEND
  /** Consulta los usuarios y conserva una copia para las búsquedas locales. */
  const cargarUsuarios = useCallback(async () => {
    try {
      setCargando(true);
      setError("");

      const response = await usuariosApi.get("");

      setUsuarios(response.data);
      setTodosUsuarios(response.data);

      console.log("Usuarios cargados:", response.data);

    } catch (err) {
      console.error("Error al cargar usuarios:", err);
      setError("No fue posible cargar los usuarios.");
    } finally {
      setCargando(false);
    }
  }, []);

  // BUSCAR USUARIOS POR NOMBRE, RUT, CORREO O ROL
  /** Filtra los usuarios por sus datos personales. */
  const buscarUsuarios = useCallback(
    (texto: string) => {
      const busqueda = texto.trim().toLowerCase();

      if (!busqueda) {
        setUsuarios(todosUsuarios);
        setError("");
        return;
      }

      const resultado = todosUsuarios.filter((usuario) => {
        return (
          usuario.nombre?.toLowerCase().includes(busqueda) ||
          usuario.apellidoPaterno?.toLowerCase().includes(busqueda) ||
          usuario.apellidoMaterno?.toLowerCase().includes(busqueda) ||
          usuario.correo?.toLowerCase().includes(busqueda) ||
          usuario.rut?.toLowerCase().includes(busqueda) ||
          usuario.rol?.toLowerCase().includes(busqueda)
        );
      });

      setUsuarios(resultado);
    },
    [todosUsuarios]
  );

  // ACTUALIZAR USUARIO
  /** Envía los cambios y actualiza los datos locales del usuario. */
  const actualizarUsuario = async (
    rut: string,
    datos: Partial<UsuarioAdmin>
  ) => {
    try {
      setError("");

      await usuariosApi.put(
        `/${encodeURIComponent(rut)}`,
        datos
      );

      await cargarUsuarios();

      return true;

    } catch (err) {
      console.error("Error al actualizar usuario:", err);
      setError("No fue posible actualizar el usuario.");
      return false;
    }
  };

  // CAMBIAR CONTRASEÑA DESDE EL PANEL ADMINISTRADOR
  /** Envía la nueva contraseña sin registrarla en la consola. */
  const cambiarPasswordUsuario = async (id: number, password: string): Promise<void> => {
    // No registrar el cuerpo de esta petición: contiene una contraseña.
    await usuariosApi.patch(`/${id}/password`, { password });
  };

  // DESACTIVAR USUARIO
  // Pendiente: implementar el endpoint correspondiente en el backend.
  /** Informa que la desactivación todavía no dispone de una operación backend. */
  const desactivarUsuario = async (_rut: string) => {
    setError(
      "La función de desactivar usuarios todavía no está implementada en el backend."
    );

    return false;
  };

  // CARGAR USUARIOS AL INICIAR EL HOOK
  /** Sincroniza la vista con cambios externos y retira sus efectos cuando corresponde. */
  useEffect(() => {
    cargarUsuarios();
  }, [cargarUsuarios]);

  return {
    usuarios,
    todosUsuarios,
    cargando,
    error,
    cargarUsuarios,
    buscarUsuarios,
    actualizarUsuario,
    cambiarPasswordUsuario,
    desactivarUsuario,
  };
}
