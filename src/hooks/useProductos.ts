/** Comparte los datos, las acciones y los estados de productos entre componentes. */
import { useCallback, useEffect, useState } from "react";
import { isAxiosError } from "axios";

import ProductosService from "../services/productosService";

import type {
  Producto,
  ProductoPayload,
} from "../services/productosService";

/** Extrae un mensaje útil de la respuesta de error del catálogo. */
const mensajeErrorProducto = (err: unknown, defecto: string): string => {
  if (isAxiosError<unknown>(err)) {
    const datos = err.response?.data;
    if (typeof datos === "string" && datos.trim()) return datos;
    if (datos && typeof datos === "object" && !Array.isArray(datos)) {
      const detalle = datos as Record<string, unknown>;
      if (typeof detalle.message === "string" && detalle.message) return detalle.message;
      if (typeof detalle.error === "string" && detalle.error) return detalle.error;
      const validaciones = Object.values(detalle).filter(
        (valor): valor is string => typeof valor === "string" && Boolean(valor.trim())
      );
      if (validaciones.length) return validaciones.join(". ");
    }
  }
  return defecto;
};

/** Comparte los datos, las acciones y los estados de productos entre componentes. */
export function useProductos() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  // LISTAR PRODUCTOS
  /** Consulta la colección de registros disponible. */
  const listar = useCallback(async () => {
    try {
      setCargando(true);
      setError("");
      const datos = await ProductosService.listar();
      setProductos(datos);
      return datos;
    } catch (err) {
      console.error("Error al obtener productos:", err);
      setError("No se pudieron cargar los productos.");
      return [];
    } finally {
      setCargando(false);
    }
  }, []);

  // CREAR PRODUCTO: devuelve el producto completo para obtener su ID.
  /** Registra un nuevo elemento con los datos recibidos. */
  const crear = async (producto: ProductoPayload): Promise<Producto> => {
    try {
      setError("");
      const nuevoProducto = await ProductosService.crear(producto);
      setProductos((actuales) => [...actuales, nuevoProducto]);
      return nuevoProducto;
    } catch (err) {
      console.error("Error al crear producto:", err);
      const mensaje = mensajeErrorProducto(err, "No se pudo registrar el producto. Comprueba la conexión y los datos ingresados.");
      setError(mensaje);
      throw new Error(mensaje, { cause: err });
    }
  };

  // ACTUALIZAR PRODUCTO
  /** Guarda los cambios del elemento indicado. */
  const actualizar = async (
    id: number,
    producto: ProductoPayload
  ): Promise<boolean> => {
    try {
      setError("");
      const productoActualizado = await ProductosService.actualizar(id, producto);
      setProductos((actuales) =>
        actuales.map((item) => item.id === id ? productoActualizado : item)
      );
      return true;
    } catch (err) {
      console.error("Error al actualizar producto:", err);
      const mensaje = mensajeErrorProducto(err, "No se pudo actualizar el producto. Comprueba la conexión y los datos ingresados.");
      setError(mensaje);
      throw new Error(mensaje, { cause: err });
    }
  };

  // ELIMINAR PRODUCTO
  /** Elimina el elemento indicado. */
  const eliminar = async (id: number): Promise<boolean> => {
    try {
      setError("");
      await ProductosService.eliminar(id);
      setProductos((actuales) => actuales.filter((item) => item.id !== id));
      return true;
    } catch (err) {
      console.error("Error al eliminar producto:", err);
      setError("No se pudo eliminar el producto.");
      return false;
    }
  };

  /** Sincroniza la vista con cambios externos y retira sus efectos cuando corresponde. */
  useEffect(() => {
    listar();
  }, [listar]);

  return { productos, cargando, error, listar, crear, actualizar, eliminar };
}

export default useProductos;
