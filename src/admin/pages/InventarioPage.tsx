/** Presenta la página de inventario y coordina sus acciones y estados. */

import { useCallback, useEffect, useState } from "react";
import { isAxiosError } from "axios";

import {
  Search,
  Package,
  AlertTriangle,
  ArrowDownCircle,
  ArrowUpCircle,
  History,
  RefreshCw,
  X,
  ChevronDown,
  CircleCheck,
  Trash2,
} from "lucide-react";

import InventarioService, {
  type Inventario,
  type MovimientoInventario,
} from "../../services/InventarioService";

import CatalogoService, {
  type Zapatilla,
} from "../../services/CatalogoService";
import ProductosService from "../../services/productosService";
import CuadroDialogo from "../../components/CuadroDialogo";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface ModeloInventario {
  clave: string;
  zapatilla?: Zapatilla;
  registros: Inventario[];
}

// Unifica espacios y mayúsculas para comparar modelos equivalentes.
/** Unifica el texto para comparar valores sin diferencias de espacios o mayúsculas. */
const normalizar = (valor: string) =>
  valor.trim().replace(/\s+/g, " ").toLocaleLowerCase("es");

// Reúne variantes del mismo modelo y ordena sus tallas y sucursales.
/** Agrupa variantes del mismo modelo y ordena sus tallas y sucursales. */
function agruparInventario(inventario: Inventario[], productos: Zapatilla[]): ModeloInventario[] {
  const catalogo = new Map(productos.map((producto) => [producto.id, producto]));
  const modelos = new Map<string, ModeloInventario>();
  for (const registro of inventario) {
    const zapatilla = catalogo.get(registro.zapatillaId);
    // La talla y el identificador de cada variante no definen el modelo.
    const clave = zapatilla
      ? JSON.stringify([
          normalizar(zapatilla.nombre), normalizar(zapatilla.marca),
          normalizar(zapatilla.color ?? ""), zapatilla.categoria?.id ?? null,
        ])
      : `id:${registro.zapatillaId}`;
    let modelo = modelos.get(clave);
    if (!modelo) {
      modelo = { clave, zapatilla, registros: [] };
      modelos.set(clave, modelo);
    } else if (!modelo.zapatilla?.imagenUrl?.trim() && zapatilla?.imagenUrl?.trim()) {
      // Aprovecha la fotografía de otra talla cuando la variante principal no tiene imagen.
      modelo.zapatilla = zapatilla;
    }
    modelo.registros.push(registro);
  }
  for (const modelo of modelos.values()) {
    modelo.registros.sort((a, b) =>
      a.talla.localeCompare(b.talla, "es", { numeric: true }) ||
      (a.sucursal ?? "").localeCompare(b.sucursal ?? "", "es"));
  }
  return [...modelos.values()];
}

/** Muestra la fotografía del modelo o un icono cuando la imagen no está disponible. */
function ImagenModelo({ imagenUrl, nombre }: { imagenUrl?: string; nombre: string }) {
  const [imagenFallida, setImagenFallida] = useState<string | null>(null);
  const ruta = imagenUrl?.trim() ?? "";
  // Conservar URLs externas, data/blob y rutas del frontend, como en el catálogo.
  const src = /^(?:[a-z][a-z\d+.-]*:|\/)/i.test(ruta) ? ruta : `/${ruta}`;

  if (!ruta || imagenFallida === src) {
    return (
      <div
        className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-[#F5F3EF]"
        role="img"
        aria-label={`Imagen no disponible: ${nombre}`}
      >
        <Package size={26} className="text-[#766B5D]" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={nombre}
      onError={() => setImagenFallida(src)}
      className="h-16 w-16 shrink-0 rounded-lg bg-[#F5F3EF] object-contain"
    />
  );
}

/** Presenta la página de inventario y coordina sus acciones y estados. */
export default function InventarioPage() {
  const [inventario, setInventario] = useState<Inventario[]>([]);
  const [productos, setProductos] = useState<Zapatilla[]>([]);

  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [huerfanoAEliminar, setHuerfanoAEliminar] = useState<number | null>(null);
  const [eliminandoHuerfano, setEliminandoHuerfano] = useState(false);

  const [registroSeleccionado, setRegistroSeleccionado] =
    useState<Inventario | null>(null);

  const [tipoMovimiento, setTipoMovimiento] =
    useState<"ENTRADA" | "SALIDA">("ENTRADA");

  const [cantidad, setCantidad] = useState("");
  const [observacion, setObservacion] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [notificacion, setNotificacion] = useState<{
    tipo: "exito" | "error" | "aviso";
    titulo: string;
    mensaje: string;
  } | null>(null);

  const [historial, setHistorial] =
    useState<MovimientoInventario[]>([]);

  const [mostrarHistorial, setMostrarHistorial] = useState(false);
  const [cargandoHistorial, setCargandoHistorial] = useState(false);

  // Consultar inventario y catálogo.
  /** Consulta las existencias y sincroniza los registros mostrados. */
  const cargarInventario = useCallback(async (mostrarCarga = false) => {
    try {
      if (mostrarCarga) {
        setCargando(true);
      }

      setError("");

      const [datosInventario, datosProductos] = await Promise.all([
        InventarioService.listar(),
        CatalogoService.listar(),
      ]);

      setInventario(datosInventario);
      setProductos(datosProductos);
    } catch (err) {
      console.error("Error al cargar inventario:", err);

      setError(
        "No se pudo actualizar el inventario. Comprueba la conexión."
      );
    } finally {
      if (mostrarCarga) {
        setCargando(false);
      }
    }
  }, []);

  // Limpieza explícita para inventario que quedó de eliminaciones anteriores.
  /** Elimina el registro antiguo después de confirmar la acción. */
  const eliminarHuerfano = async () => {
    if (huerfanoAEliminar === null || eliminandoHuerfano) return;
    try {
      setEliminandoHuerfano(true);
      await ProductosService.eliminar(huerfanoAEliminar);
      setHuerfanoAEliminar(null);
      await cargarInventario(false);
      setNotificacion({
        tipo: "exito",
        titulo: "Inventario eliminado",
        mensaje: "Se eliminaron las tallas y movimientos del modelo que ya no existe.",
      });
    } catch (err: unknown) {
      const datos = isAxiosError<{ message?: string; error?: string }>(err)
        ? err.response?.data : undefined;
      setHuerfanoAEliminar(null);
      setNotificacion({
        tipo: "error",
        titulo: "No se pudo eliminar el inventario",
        mensaje: datos?.message || datos?.error || "Comprueba la conexión e inténtalo de nuevo.",
      });
    } finally {
      setEliminandoHuerfano(false);
    }
  };

  // Primera carga y actualización automática cada 5 segundos.
  /** Sincroniza la vista con cambios externos y retira sus efectos cuando corresponde. */
  useEffect(() => {
    cargarInventario(true);

    const intervalo = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        cargarInventario(false);
      }
    }, 5000);

    /** Actualiza los datos cuando la ventana vuelve a estar activa. */
    const actualizarAlVolver = () => {
      if (document.visibilityState === "visible") {
        cargarInventario(false);
      }
    };

    document.addEventListener("visibilitychange", actualizarAlVolver);

    return () => {
      window.clearInterval(intervalo);
      document.removeEventListener(
        "visibilitychange",
        actualizarAlVolver
      );
    };
  }, [cargarInventario]);

  // Buscar zapatilla relacionada con el inventario.
  /** Busca los datos del producto asociado al registro de inventario. */
  const obtenerZapatilla = (zapatillaId: number) => {
    return productos.find((producto) => producto.id === zapatillaId);
  };

  // Buscar modelos completos para conservar todas sus tallas en el detalle.
  const modelos = agruparInventario(inventario, productos);
  const termino = busqueda.trim().toLocaleLowerCase("es");
  const modelosFiltrados = modelos.filter(({ zapatilla, registros }) =>
    [zapatilla?.nombre, zapatilla?.marca, zapatilla?.color].some(
      (valor) => valor?.toLocaleLowerCase("es").includes(termino)
    ) || registros.some((item) =>
      [String(item.zapatillaId), item.talla, item.sucursal ?? ""].some(
        (valor) => valor.toLocaleLowerCase("es").includes(termino)
      )
    )
  );

  // Indicadores.
  const totalUnidades = inventario.reduce(
    (total, item) => total + Number(item.cantidadDisponible),
    0
  );

  const stockCritico = inventario.filter(
    (item) =>
      Number(item.cantidadDisponible) <= Number(item.umbralMinimo)
  ).length;

  // Abrir formulario de movimiento.
  /** Prepara el formulario de entrada o salida del registro seleccionado. */
  const abrirMovimiento = (
    item: Inventario,
    tipo: "ENTRADA" | "SALIDA"
  ) => {
    setRegistroSeleccionado(item);
    setTipoMovimiento(tipo);
    setCantidad("");
    setObservacion("");
    setMostrarHistorial(false);
  };

  // Registrar entrada o salida manual.
  /** Valida y guarda el movimiento, después actualiza las existencias. */
  const registrarMovimiento = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!registroSeleccionado?.id || guardando) return;

    const cantidadNumerica = Number(cantidad);

    if (!Number.isInteger(cantidadNumerica) || cantidadNumerica <= 0) {
      setNotificacion({
        tipo: "aviso",
        titulo: "Cantidad no válida",
        mensaje: "Ingresa una cantidad entera mayor que cero.",
      });
      return;
    }

    if (
      tipoMovimiento === "SALIDA" &&
      cantidadNumerica > registroSeleccionado.cantidadDisponible
    ) {
      setNotificacion({
        tipo: "aviso",
        titulo: "Stock insuficiente",
        mensaje: "No existe stock suficiente para realizar esta salida.",
      });
      return;
    }

    try {
      setGuardando(true);

      await InventarioService.registrarMovimiento(
        registroSeleccionado.id,
        {
          tipoMovimiento,
          cantidad: cantidadNumerica,
          observacion,
        }
      );

      setRegistroSeleccionado(null);
      setNotificacion({
        tipo: "exito",
        titulo: tipoMovimiento === "ENTRADA" ? "Entrada registrada" : "Salida registrada",
        mensaje: `Se registró correctamente ${tipoMovimiento === "ENTRADA" ? "la entrada" : "la salida"} de ${cantidadNumerica} ${cantidadNumerica === 1 ? "unidad" : "unidades"} en la talla ${registroSeleccionado.talla}.`,
      });

      await cargarInventario(false);
    } catch (err: unknown) {
      console.error("Error al registrar movimiento:", err);

      const datosError = isAxiosError<{ message?: string; error?: string }>(err)
        ? err.response?.data
        : undefined;
      setNotificacion({
        tipo: "error",
        titulo: "No se pudo registrar el movimiento",
        mensaje: datosError?.message || datosError?.error ||
          "Comprueba la conexión e inténtalo de nuevo.",
      });
    } finally {
      setGuardando(false);
    }
  };

  // Consultar historial.
  /** Carga y muestra los movimientos del registro seleccionado. */
  const verHistorial = async (item: Inventario) => {
    try {
      setRegistroSeleccionado(item);
      setCargandoHistorial(true);
      setHistorial([]);
      setMostrarHistorial(true);

      const datos = await InventarioService.consultarHistorial(item.id);

      setHistorial(datos);
    } catch (err) {
      console.error("Error al cargar historial:", err);

      setNotificacion({
        tipo: "error",
        titulo: "Historial no disponible",
        mensaje: "No se pudo cargar el historial. Inténtalo de nuevo.",
      });

      setMostrarHistorial(false);
      setRegistroSeleccionado(null);
    } finally {
      setCargandoHistorial(false);
    }
  };

  // Cerrar ventanas.
  /** Cierra la ventana y limpia su selección y sus mensajes. */
  const cerrarModal = () => {
    setRegistroSeleccionado(null);
    setMostrarHistorial(false);
    setHistorial([]);
  };

  return (
    <div className="space-y-6">

      {/* ENCABEZADO */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#393632]">
            Gestión de inventario
          </h1>

          <p className="mt-1 text-sm text-[#77716A]">
            Consulta cada modelo y despliega sus tallas para administrar el stock.
          </p>
        </div>

        <button
          type="button"
          onClick={() => cargarInventario(true)}
          disabled={cargando}
          className="flex items-center gap-2 rounded-lg border border-[#E5E0D8] bg-white px-4 py-2.5 text-sm font-medium hover:bg-[#F5F3EF] disabled:opacity-50"
        >
          <RefreshCw size={17} />
          Actualizar
        </button>
      </div>

      {/* INDICADORES */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

        <div className="rounded-xl border border-[#E5E0D8] bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#77716A]">
                Unidades disponibles
              </p>

              <h2 className="mt-2 text-3xl font-bold text-[#393632]">
                {totalUnidades}
              </h2>
            </div>

            <Package size={30} className="text-[#766B5D]" />
          </div>
        </div>

        <div className="rounded-xl border border-[#E5E0D8] bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#77716A]">
                Registros con stock crítico
              </p>

              <h2 className="mt-2 text-3xl font-bold text-red-600">
                {stockCritico}
              </h2>
            </div>

            <AlertTriangle size={30} className="text-red-500" />
          </div>
        </div>

      </div>

      {/* BUSCADOR */}
      <div className="rounded-xl border border-[#E5E0D8] bg-white p-4">
        <div className="relative">
          <Search
            size={19}
            className="absolute left-3 top-3 text-[#77716A]"
          />

          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por producto, marca, ID, talla o sucursal..."
            className="w-full rounded-lg border border-[#E5E0D8] py-2.5 pl-10 pr-4 outline-none focus:border-[#766B5D]"
          />
        </div>
      </div>

      {/* TABLA */}
      <div className="overflow-hidden rounded-xl border border-[#E5E0D8] bg-white">

        <div className="border-b border-[#E5E0D8] p-5 flex justify-between">
          <h2 className="font-semibold text-[#393632]">
            Existencias por modelo ({modelosFiltrados.length})
          </h2>

          <span className="text-xs text-[#77716A]">
            Actualización automática cada 5 segundos
          </span>
        </div>

        {cargando ? (
          <p className="p-8 text-center text-[#77716A]">
            Cargando inventario...
          </p>
        ) : error && inventario.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-red-600">{error}</p>

            <button
              type="button"
              onClick={() => cargarInventario(true)}
              className="mt-3 rounded-lg bg-[#393632] px-4 py-2 text-sm text-white"
            >
              Reintentar
            </button>
          </div>
        ) : modelosFiltrados.length === 0 ? (
          <p className="p-8 text-center text-[#77716A]">
            No se encontraron modelos en el inventario.
          </p>
        ) : (
          <div className="divide-y divide-[#E5E0D8]">
            {modelosFiltrados.map(({ clave, zapatilla, registros }) => {
              const tallas = [...new Set(registros.map((item) => item.talla))];
              const stock = registros.reduce(
                (total, item) => total + Number(item.cantidadDisponible), 0
              );
              const criticos = registros.filter((item) =>
                Number(item.cantidadDisponible) <= Number(item.umbralMinimo ?? 5)
              ).length;

              return (
                <details key={clave} className="group">
                  <summary className="flex cursor-pointer list-none flex-wrap items-center gap-4 p-5 hover:bg-[#FAF9F7] [&::-webkit-details-marker]:hidden">
                    <ImagenModelo
                      imagenUrl={zapatilla?.imagenUrl}
                      nombre={zapatilla?.nombre || `Zapatilla #${registros[0].zapatillaId}`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-[#393632]">
                        {zapatilla?.nombre || `Zapatilla #${registros[0].zapatillaId}`}
                      </p>
                      <p className="text-sm text-[#77716A]">
                        {zapatilla?.marca || "Marca no disponible"}
                        {zapatilla?.color ? ` · ${zapatilla.color}` : ""}
                      </p>
                      <p className="mt-1 text-xs text-[#77716A]">
                        {tallas.length} {tallas.length === 1 ? "talla" : "tallas"}: {tallas.join(", ")}
                      </p>
                      {!zapatilla && (
                        <p className="mt-1 text-xs text-red-600">El modelo ya no existe en el catálogo.</p>
                      )}
                    </div>
                    <div className="text-right text-sm">
                      <p className="font-semibold text-[#393632]">{stock} unidades</p>
                      {criticos > 0 && (
                        <p className="text-xs text-red-600">{criticos} registros con stock crítico</p>
                      )}
                    </div>
                    <span className="flex items-center gap-2 text-sm text-[#766B5D]">
                      Ver tallas
                      <ChevronDown size={18} className="transition-transform group-open:rotate-180" />
                    </span>
                    {!zapatilla && (
                      <button
                        type="button"
                        onClick={(evento) => {
                          evento.preventDefault();
                          evento.stopPropagation();
                          setHuerfanoAEliminar(registros[0].zapatillaId);
                        }}
                        className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
                      >
                        <Trash2 size={16} />
                        Eliminar del inventario
                      </button>
                    )}
                  </summary>
                  <div className="overflow-x-auto border-t border-[#E5E0D8]">
             <table className="w-full text-left text-sm">

              <thead className="bg-[#F5F3EF] text-[#77716A]">
                <tr>
                  <th className="px-5 py-4">Talla</th>
                  <th className="px-5 py-4">Sucursal</th>
                  <th className="px-5 py-4">Stock</th>
                  <th className="px-5 py-4">Umbral mínimo</th>
                  <th className="px-5 py-4">Estado</th>
                  <th className="px-5 py-4">Acciones</th>
                </tr>
              </thead>

              <tbody>
                {registros.map((item) => {
                  const critico =
                    Number(item.cantidadDisponible) <=
                    Number(item.umbralMinimo);

                  return (
                    <tr
                      key={item.id}
                      className="border-t border-[#E5E0D8] hover:bg-[#FAF9F7]"
                    >

                      <td className="px-5 py-4">{item.talla}</td>

                      <td className="px-5 py-4">{item.sucursal}</td>

                      <td className="px-5 py-4 font-semibold">
                        {item.cantidadDisponible}
                      </td>

                      <td className="px-5 py-4">
                        {item.umbralMinimo}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            critico
                              ? "bg-red-100 text-red-700"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          {critico ? "Stock crítico" : "Disponible"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">

                          <button
                            type="button"
                            title="Registrar entrada"
                            onClick={() =>
                              abrirMovimiento(item, "ENTRADA")
                            }
                            className="rounded-lg bg-green-50 p-2 text-green-700 hover:bg-green-100"
                          >
                            <ArrowDownCircle size={18} />
                          </button>

                          <button
                            type="button"
                            title="Registrar salida"
                            onClick={() =>
                              abrirMovimiento(item, "SALIDA")
                            }
                            className="rounded-lg bg-red-50 p-2 text-red-700 hover:bg-red-100"
                          >
                            <ArrowUpCircle size={18} />
                          </button>

                          <button
                            type="button"
                            title="Ver historial"
                            onClick={() => verHistorial(item)}
                            className="rounded-lg bg-[#F5F3EF] p-2 text-[#766B5D] hover:bg-[#E5E0D8]"
                          >
                            <History size={18} />
                          </button>

                        </div>
                      </td>

                    </tr>
                  );
                })}
              </tbody>

             </table>
                  </div>
                </details>
              );
            })}
          </div>
        )}

        {error && inventario.length > 0 && (
          <p className="border-t border-red-100 bg-red-50 px-5 py-2 text-sm text-red-600">
            No se pudo actualizar la información más reciente: {error}
          </p>
        )}

      </div>

      {/* MODAL DE MOVIMIENTO */}
      {registroSeleccionado && !mostrarHistorial && (
        <CuadroDialogo
          abierto={Boolean(registroSeleccionado) && !mostrarHistorial}
          alCambiar={(abierto) => { if (!abierto && !guardando) cerrarModal(); }}
          titulo={`Registrar ${tipoMovimiento.toLowerCase()}`}
          descripcion="Registra una entrada o salida para la talla y sucursal seleccionadas."
        >

            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#393632]">
                Registrar {tipoMovimiento.toLowerCase()}
              </h2>

              <button
                type="button"
                onClick={cerrarModal}
                className="text-[#77716A] hover:text-[#393632]"
              >
                <X size={22} />
              </button>
            </div>

            <p className="mb-4 text-sm text-[#77716A]">
              {obtenerZapatilla(registroSeleccionado.zapatillaId)?.nombre ||
                `Zapatilla #${registroSeleccionado.zapatillaId}`}
              {" · "}
              Talla {registroSeleccionado.talla}
              {" · "}
              Stock actual: {registroSeleccionado.cantidadDisponible}
            </p>

            <form onSubmit={registrarMovimiento} noValidate className="space-y-4">

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Tipo de movimiento
                </label>

                <select
                  value={tipoMovimiento}
                  onChange={(e) =>
                    setTipoMovimiento(
                      e.target.value as "ENTRADA" | "SALIDA"
                    )
                  }
                  className="w-full rounded-lg border border-[#E5E0D8] p-3 outline-none focus:border-[#766B5D]"
                >
                  <option value="ENTRADA">Entrada</option>
                  <option value="SALIDA">Salida</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Cantidad
                </label>

                <input
                  type="number"
                  min="1"
                  required
                  value={cantidad}
                  onChange={(e) => setCantidad(e.target.value)}
                  className="w-full rounded-lg border border-[#E5E0D8] p-3 outline-none focus:border-[#766B5D]"
                  placeholder="Ejemplo: 5"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Observación
                </label>

                <textarea
                  value={observacion}
                  onChange={(e) => setObservacion(e.target.value)}
                  className="w-full rounded-lg border border-[#E5E0D8] p-3 outline-none focus:border-[#766B5D]"
                  placeholder="Describe el movimiento..."
                  rows={3}
                />
              </div>

              <button
                type="submit"
                disabled={guardando}
                className="w-full rounded-lg bg-[#393632] py-3 font-semibold text-white hover:bg-[#766B5D] disabled:opacity-50"
              >
                {guardando ? "Guardando..." : "Guardar movimiento"}
              </button>

            </form>
        </CuadroDialogo>
      )}

      {/* MODAL DE HISTORIAL */}
      {mostrarHistorial && registroSeleccionado && (
        <CuadroDialogo
          abierto={mostrarHistorial && Boolean(registroSeleccionado)}
          alCambiar={(abierto) => { if (!abierto) cerrarModal(); }}
          titulo="Historial de movimientos"
          descripcion="Consulta las entradas y salidas de la talla seleccionada."
          amplio
        >

            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#393632]">
                  Historial de movimientos
                </h2>

                <p className="text-sm text-[#77716A]">
                  {obtenerZapatilla(registroSeleccionado.zapatillaId)?.nombre ||
                    `Zapatilla #${registroSeleccionado.zapatillaId}`}
                  {" · "}
                  Talla {registroSeleccionado.talla}
                </p>
              </div>

              <button
                type="button"
                onClick={cerrarModal}
                className="text-[#77716A] hover:text-[#393632]"
              >
                <X size={22} />
              </button>
            </div>

            {cargandoHistorial ? (
              <p className="py-8 text-center text-[#77716A]">
                Cargando historial...
              </p>
            ) : historial.length === 0 ? (
              <p className="py-8 text-center text-[#77716A]">
                No hay movimientos registrados.
              </p>
            ) : (
              <div className="max-h-80 overflow-y-auto">

                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F5F3EF]">
                    <tr>
                      <th className="p-3">Tipo</th>
                      <th className="p-3">Cantidad</th>
                      <th className="p-3">Fecha</th>
                      <th className="p-3">Observación</th>
                    </tr>
                  </thead>

                  <tbody>
                    {historial.map((movimiento) => (
                      <tr
                        key={movimiento.id}
                        className="border-t border-[#E5E0D8]"
                      >
                        <td className="p-3 font-medium">
                          {movimiento.tipoMovimiento}
                        </td>

                        <td className="p-3">
                          {movimiento.cantidad}
                        </td>

                        <td className="p-3">
                          {movimiento.fechaMovimiento
                            ? new Date(
                                movimiento.fechaMovimiento
                              ).toLocaleString("es-CL")
                            : "-"}
                        </td>

                        <td className="p-3">
                          {movimiento.observacion || "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

              </div>
            )}

        </CuadroDialogo>
      )}

      {/* CONFIRMACIÓN PARA REGISTROS ANTIGUOS SIN MODELO */}
      <AlertDialog
        open={huerfanoAEliminar !== null}
        onOpenChange={(abierto) => {
          if (!abierto && !eliminandoHuerfano) setHuerfanoAEliminar(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar inventario de Zapatilla #{huerfanoAEliminar}?</AlertDialogTitle>
            <AlertDialogDescription>
              Este modelo ya no existe en el catálogo. Se eliminarán todas sus tallas,
              existencias y movimientos de inventario. Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={eliminandoHuerfano}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={eliminarHuerfano}
              disabled={eliminandoHuerfano}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              {eliminandoHuerfano ? "Eliminando..." : "Eliminar inventario"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* NOTIFICACIONES DE INVENTARIO */}
      <AlertDialog
        open={notificacion !== null}
        onOpenChange={(abierto) => {
          if (!abierto) setNotificacion(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <div
              className={`mb-2 flex h-11 w-11 items-center justify-center rounded-full ${
                notificacion?.tipo === "exito"
                  ? "bg-green-100 text-green-700"
                  : notificacion?.tipo === "error"
                    ? "bg-red-100 text-red-700"
                    : "bg-amber-100 text-amber-700"
              }`}
              aria-hidden="true"
            >
              {notificacion?.tipo === "exito" ? <CircleCheck size={24} /> : <AlertTriangle size={24} />}
            </div>
            <AlertDialogTitle>{notificacion?.titulo}</AlertDialogTitle>
            <AlertDialogDescription>{notificacion?.mensaje}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setNotificacion(null)}>
              Entendido
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
