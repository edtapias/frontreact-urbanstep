/** Comunica la interfaz con las operaciones del backend mediante el Gateway. */

import { crearClienteApi } from "../lib/api";

const carritoApi = crearClienteApi("/api/carrito");

// Consulta el catálogo mediante el Gateway, igual que las operaciones del carrito.
const catalogoApi = crearClienteApi("/api");

export interface ItemCarrito {
  id: number;
  productoId: number;
  nombreProducto: string;
  talla: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
  imagenUrl?: string;
  imagen?: string;
  urlImagen?: string;
}

export interface Carrito {
  id: number | null;
  clienteId: number;
  items: ItemCarrito[];
  subtotal: number;
  iva: number;
  descuento: number;
  total: number;
  fechaCreacion: string;
}

export interface AgregarItemDTO {
  productoId: number;
  talla: string;
  cantidad: number;
}

// Busca la imagen de cada producto en el catálogo
/** Completa las imágenes desde el catálogo sin impedir mostrar el carrito si una consulta falla. */
const agregarImagenes = async (carrito: Carrito): Promise<Carrito> => {
  if (!carrito || !Array.isArray(carrito.items)) {
    return carrito;
  }

  const itemsActualizados = await Promise.all(
    carrito.items.map(async (item) => {
      try {
        const respuesta = await catalogoApi.get(
          `/zapatillas/${item.productoId}`
        );

        // Algunos servicios devuelven el producto directamente
        // y otros lo incluyen dentro de una propiedad "data".
        const producto = respuesta.data?.data ?? respuesta.data;

        return {
          ...item,
          nombreProducto:
            item.nombreProducto || producto.nombre || "Zapatilla",
          imagenUrl:
            producto.imagenUrl ||
            producto.imagen ||
            producto.urlImagen ||
            item.imagenUrl ||
            item.imagen ||
            item.urlImagen ||
            "",
        };
      } catch (error) {
        console.error(
          `No se pudo obtener la imagen del producto ${item.productoId}:`,
          error
        );

        // Si falla el catálogo, conservamos los datos del carrito.
        return item;
      }
    })
  );

  return {
    ...carrito,
    items: itemsActualizados,
  };
};

const CarritoService = {
  /** Consulta el elemento correspondiente al identificador recibido. */
  obtener: async (clienteId: number): Promise<Carrito> => {
    const respuesta = await carritoApi.get(`/${clienteId}`);
    return agregarImagenes(respuesta.data);
  },

  /** Añade el elemento indicado con los datos recibidos. */
  agregar: async (
    clienteId: number,
    datos: AgregarItemDTO
  ): Promise<Carrito> => {
    const respuesta = await carritoApi.post(`/${clienteId}/items`, datos);
    return agregarImagenes(respuesta.data);
  },

  /** Elimina el elemento indicado. */
  eliminar: async (clienteId: number, itemId: number): Promise<void> => {
    await carritoApi.delete(`/${clienteId}/items/${itemId}`);
  },

  /** Actualiza las unidades del producto indicado. */
  actualizarCantidad: async (
    clienteId: number,
    itemId: number,
    cantidad: number
  ): Promise<Carrito> => {
    const respuesta = await carritoApi.put(
      `/${clienteId}/items/${itemId}/cantidad`,
      { cantidad }
    );

    return agregarImagenes(respuesta.data);
  },

  /** Cambia la talla del producto indicado. */
  actualizarTalla: async (
    clienteId: number,
    itemId: number,
    talla: string
  ): Promise<Carrito> => {
    const respuesta = await carritoApi.put(
      `/${clienteId}/items/${itemId}/talla`,
      { talla }
    );

    return agregarImagenes(respuesta.data);
  },

  /** Elimina todos los elementos de la colección indicada. */
  vaciar: async (clienteId: number): Promise<void> => {
    await carritoApi.delete(`/${clienteId}/vaciar`);
  },
};

export default CarritoService;
