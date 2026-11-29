/** Comunica la interfaz con las operaciones del backend mediante el Gateway. */
import { crearClienteApi } from "../lib/api";

const catalogoApi = crearClienteApi("/api/zapatillas");

export interface Zapatilla {
  id: number;
  nombre: string;
  marca: string;
  color: string;
  precio: number;
  stock: number;
  imagenUrl: string;
  talla: string;
  categoria?: {
    id: number;
    nombre: string;
  };
}

const CatalogoService = {
  /** Consulta la colección de registros disponible. */
  listar: async (): Promise<Zapatilla[]> => {
    const respuesta = await catalogoApi.get("");

    return Array.isArray(respuesta.data)
      ? respuesta.data
      : respuesta.data.content ?? [];
  },
};

export default CatalogoService;
