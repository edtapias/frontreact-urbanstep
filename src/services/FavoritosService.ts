/** Comunica la interfaz con las operaciones del backend mediante el Gateway. */

import { crearClienteApi } from "../lib/api";

const favoritosApi = crearClienteApi("/api/usuarios");

export interface FavoritoDTO {
  productoId: number;
}

export interface Favorito {
  id: number;
  usuarioId: number;
  productoId: number;
}

const FavoritosService = {
  /** Añade el elemento indicado con los datos recibidos. */
  agregar: async (
    usuarioId: number,
    datos: FavoritoDTO
  ) => {
    const respuesta = await favoritosApi.post(
      `/${usuarioId}/favoritos`,
      datos
    );
    return respuesta.data;
  },

  /** Consulta la colección de registros disponible. */
  listar: async (usuarioId: number): Promise<Favorito[]> => {
    const respuesta = await favoritosApi.get(
      `/${usuarioId}/favoritos`
    );
    return respuesta.data;
  },

  /** Elimina el elemento indicado. */
  eliminar: async (
    usuarioId: number,
    productoId: number
  ) => {
    const respuesta = await favoritosApi.delete(
      `/${usuarioId}/favoritos/${productoId}`
    );
    return respuesta.data;
  },
};

export default FavoritosService;
