/** Comparte los datos, las acciones y los estados de resenas entre componentes. */

import { useCallback, useEffect, useState } from "react";
import { ResenasService } from "../services/ResenasService";
import type {
  Resena,
  NuevaResena,
} from "../services/ResenasService";

/** Comparte los datos, las acciones y los estados de resenas entre componentes. */
export function useResenas(zapatillaId: number) {
  const [resenas, setResenas] = useState<Resena[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Cargar reseñas de la zapatilla
  /** Consulta las reseñas pendientes de revisión. */
  const cargarResenas = useCallback(
    async (puntuacion?: number) => {
      try {
        setLoading(true);
        setError("");

        const datos = await ResenasService.obtenerPorZapatilla(
          zapatillaId,
          puntuacion
        );

        setResenas(datos);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "No se pudieron cargar las reseñas"
        );
        setResenas([]);
      } finally {
        setLoading(false);
      }
    },
    [zapatillaId]
  );

  // Cargar automáticamente al seleccionar una zapatilla
  /** Sincroniza la vista con cambios externos y retira sus efectos cuando corresponde. */
  useEffect(() => {
    cargarResenas();
  }, [cargarResenas]);

  // Publicar una reseña
  /** Envía la nueva reseña y actualiza la lista visible. */
  const publicarResena = async (datos: NuevaResena): Promise<boolean> => {
    try {
      await ResenasService.crear(datos);
      return true;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo publicar la reseña"
      );
      return false;
    }
  };

  return {
    resenas,
    loading,
    error,
    cargarResenas,
    publicarResena,
  };
}
