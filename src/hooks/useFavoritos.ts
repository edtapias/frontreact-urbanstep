/** Comparte los datos, las acciones y los estados de favoritos entre componentes. */

import { useCallback, useEffect, useState } from "react";
import FavoritosService from "../services/FavoritosService";
import { useSesion } from "./useSesion";

/** Comparte los datos, las acciones y los estados de favoritos entre componentes. */
export function useFavoritos() {
  const [favoritos, setFavoritos] = useState<number[]>([]);
  const [cargandoFavoritos, setCargandoFavoritos] = useState(false);
  const [errorFavoritos, setErrorFavoritos] = useState("");

  // Obtener el usuario que inició sesión.
  const usuario = useSesion();
  const usuarioId = usuario?.id ? Number(usuario.id) : null;

  // Recuperar favoritos desde la base de datos.
  /** Consulta los favoritos del usuario y actualiza su estado local. */
  const cargarFavoritos = useCallback(async () => {
    if (!usuarioId) {
      setFavoritos([]);
      return;
    }

    try {
      setCargandoFavoritos(true);
      setErrorFavoritos("");

      const datos = await FavoritosService.listar(usuarioId);

      setFavoritos(
        datos.map((favorito) => favorito.productoId)
      );
    } catch (error) {
      console.error("Error al cargar favoritos:", error);
      setErrorFavoritos("No se pudieron cargar tus favoritos.");
    } finally {
      setCargandoFavoritos(false);
    }
  }, [usuarioId]);

  /** Sincroniza la vista con cambios externos y retira sus efectos cuando corresponde. */
  useEffect(() => {
    cargarFavoritos();
  }, [cargarFavoritos]);

  // Agregar o quitar una zapatilla.
  /** Añade o retira el producto de favoritos y sincroniza el estado local. */
  const toggleFavorito = async (productoId: number) => {
    if (!usuarioId) {
      return { requiereLogin: true, exito: false };
    }

    try {
      setErrorFavoritos("");

      if (favoritos.includes(productoId)) {
        await FavoritosService.eliminar(usuarioId, productoId);

        setFavoritos((actuales) =>
          actuales.filter((id) => id !== productoId)
        );
      } else {
        await FavoritosService.agregar(usuarioId, {
          productoId,
        });

        setFavoritos((actuales) => [...actuales, productoId]);
      }

      return { requiereLogin: false, exito: true };

    } catch (error) {
      console.error("Error al actualizar favoritos:", error);
      setErrorFavoritos("No se pudo actualizar el favorito.");

      return { requiereLogin: false, exito: false };
    }
  };

  return {
    favoritos,
    cargandoFavoritos,
    errorFavoritos,
    toggleFavorito,
    cargarFavoritos,
    usuarioId,
  };
}
