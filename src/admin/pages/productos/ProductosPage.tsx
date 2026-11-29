/** Presenta la página de productos y coordina sus acciones y estados. */
import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { isAxiosError } from "axios";
import { useDialogos } from "../../../hooks/useDialogos";

import useProductos from "../../../hooks/useProductos";

import ProductosService, {
  type Producto,
  type ProductoPayload,
  type Categoria,
} from "../../../services/productosService";

import InventarioService, {
  type Inventario,
} from "../../../services/InventarioService";

type TallaStock = {
  talla: string;
  stock: string;
};

const formularioInicial: ProductoPayload = {
  nombre: "",
  marca: "",
  color: "",
  precio: 0,
  stock: 0,
  imagenUrl: "",
  talla: "",
  destacado: false,
  categoria: {
    id: 0,
    nombre: "",
  },
};

/** Presenta la página de productos y coordina sus acciones y estados. */
export default function ProductosPage() {
  const { avisar, confirmar } = useDialogos();
  const {
    productos,
    cargando,
    error,
    crear,
    actualizar,
    eliminar,
  } = useProductos();

  const [inventario, setInventario] = useState<Inventario[]>([]);
  const [cargandoInventario, setCargandoInventario] = useState(true);
  const [errorInventario, setErrorInventario] = useState("");
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [cargandoCategorias, setCargandoCategorias] = useState(true);
  const [errorCategorias, setErrorCategorias] = useState("");

  const [formulario, setFormulario] =
    useState<ProductoPayload>(formularioInicial);
  const categoriaSeleccionada = categorias.find(
    (categoria) => categoria.id === Number(formulario.categoria.id)
  );

  // El precio se maneja como texto para poder dejar el campo vacío
  // mientras se escribe, en lugar de mostrar siempre un 0.
  const [precioTexto, setPrecioTexto] = useState("");

  const [tallas, setTallas] = useState<TallaStock[]>([
    { talla: "", stock: "" },
  ]);

  const [productoEditando, setProductoEditando] =
    useState<number | null>(null);

  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [guardando, setGuardando] = useState(false);

  // REFERENCIA Y ESTADO DE LA IMAGEN
  const inputImagenRef = useRef<HTMLInputElement>(null);
  const seleccionImagenRef = useRef(0);
  const [archivoImagen, setArchivoImagen] = useState<File | null>(null);
  const [validandoImagen, setValidandoImagen] = useState(false);
  const [errorImagen, setErrorImagen] = useState("");

  // El archivo ya debe estar copiado en public/imagenes: solo se guarda su ruta.
  /** Valida la imagen elegida y conserva su ruta corta para el producto. */
  const seleccionarImagen = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const archivo = event.target.files?.[0];

    if (!archivo) return;

    const input = event.currentTarget;
    const seleccion = ++seleccionImagenRef.current;
    setValidandoImagen(false);
    setErrorImagen("");
    setArchivoImagen(null);
    setFormulario((actual) => ({ ...actual, imagenUrl: "" }));

    const formatosPermitidos = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!formatosPermitidos.includes(archivo.type)) {
      setErrorImagen("Selecciona una imagen JPG, PNG o WEBP.");
      input.value = "";
      return;
    }

    if (archivo.size > 5 * 1024 * 1024) {
      setErrorImagen("La imagen no puede superar los 5 MB.");
      input.value = "";
      return;
    }

    const rutaImagen = `/imagenes/${encodeURIComponent(archivo.name)}`;
    if (rutaImagen.length > 500) {
      setErrorImagen("El nombre de la imagen es demasiado largo. Renombra el archivo y vuelve a seleccionarlo.");
      input.value = "";
      return;
    }

    setValidandoImagen(true);
    const existe = await new Promise<boolean>((resolve) => {
      const imagen = new Image();
      imagen.onload = () => resolve(true);
      imagen.onerror = () => resolve(false);
      imagen.src = rutaImagen;
    });

    // Evitar que una comprobación anterior modifique otro producto o formulario.
    if (seleccion !== seleccionImagenRef.current) return;
    setValidandoImagen(false);

    if (!existe) {
      setErrorImagen(`No se pudo cargar ${rutaImagen}. Copia primero "${archivo.name}" en urbanstep/public/imagenes y vuelve a seleccionarla.`);
      input.value = "";
      return;
    }

    setArchivoImagen(archivo);
    setFormulario((actual) => ({ ...actual, imagenUrl: rutaImagen }));
  };

  // Cargar inventario
  /** Consulta las existencias y sincroniza los registros mostrados. */
  const cargarInventario = useCallback(async () => {
    try {
      setErrorInventario("");

      const datos = await InventarioService.listar();
      setInventario(datos);
    } catch (err) {
      console.error("Error al cargar inventario:", err);

      setErrorInventario(
        "No se pudo actualizar el stock real del inventario."
      );
    } finally {
      setCargandoInventario(false);
    }
  }, []);

  /** Consulta las categorías disponibles para seleccionar una categoría real del catálogo. */
  const cargarCategorias = useCallback(async () => {
    try {
      setCargandoCategorias(true);
      setErrorCategorias("");
      setCategorias(await ProductosService.listarCategorias());
    } catch (err) {
      console.error("Error al cargar categorías:", err);
      setErrorCategorias("No se pudieron cargar las categorías. Comprueba la conexión.");
    } finally {
      setCargandoCategorias(false);
    }
  }, []);

  /** Sincroniza la vista con cambios externos y retira sus efectos cuando corresponde. */
  useEffect(() => {
    cargarInventario();
    cargarCategorias();

    const intervalo = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        cargarInventario();
      }
    }, 5000);

    /** Actualiza los datos cuando la ventana vuelve a estar activa. */
    const actualizarAlVolver = () => {
      if (document.visibilityState === "visible") {
        cargarInventario();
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
  }, [cargarInventario, cargarCategorias]);

  // Obtener stock real de una zapatilla
  /** Calcula las existencias del producto a partir del inventario disponible. */
  const obtenerStockReal = (zapatillaId: number): number => {
    return inventario
      .filter((item) => item.zapatillaId === zapatillaId)
      .reduce(
        (total, item) =>
          total + Number(item.cantidadDisponible || 0),
        0
      );
  };

  // Stock total del formulario
  const stockTotal = tallas.reduce(
    (total, item) => total + Number(item.stock || 0),
    0
  );

  // Modificar campos del formulario
  /** Actualiza el campo indicado del formulario. */
  const cambiarCampo = (
    campo: keyof ProductoPayload,
    valor: string | number | boolean
  ) => {
    setFormulario((actual) => ({
      ...actual,
      [campo]: valor,
    }));
  };

  // Modificar una talla
  /** Actualiza la talla o el texto del stock sin convertirlo durante la escritura. */
  const cambiarTalla = (
    indice: number,
    campo: keyof TallaStock,
    valor: string
  ) => {
    setTallas((actual) =>
      actual.map((item, i) =>
        i === indice
          ? { ...item, [campo]: valor }
          : item
      )
    );
  };

  // Agregar otra talla
  /** Añade una fila vacía para registrar otra talla y su stock. */
  const agregarTalla = () => {
    setTallas((actual) => [
      ...actual,
      { talla: "", stock: "" },
    ]);
  };

  // Eliminar talla
  /** Quita la talla seleccionada sin permitir que el formulario quede sin tallas. */
  const eliminarTalla = async (indice: number) => {
    if (tallas.length === 1) {
      await avisar("Debes mantener al menos una talla.");
      return;
    }

    setTallas((actual) =>
      actual.filter((_, i) => i !== indice)
    );
  };

  // Cerrar y limpiar formulario
  /** Restablece los datos iniciales y cierra el formulario del producto. */
  const limpiarFormulario = () => {
    setFormulario({
      ...formularioInicial,
      categoria: { ...formularioInicial.categoria },
    });

    setPrecioTexto("");
    setTallas([{ talla: "", stock: "" }]);
    setProductoEditando(null);
    setMostrarFormulario(false);

    setArchivoImagen(null);
    seleccionImagenRef.current += 1;
    setValidandoImagen(false);
    setErrorImagen("");

    if (inputImagenRef.current) {
      inputImagenRef.current.value = "";
    }
  };

  // Editar producto
  /** Carga el producto y sus existencias en el formulario de edición. */
  const editarProducto = (producto: Producto) => {
    setFormulario({
      nombre: producto.nombre,
      marca: producto.marca,
      color: producto.color,
      precio: producto.precio,
      stock: obtenerStockReal(producto.id),
      imagenUrl: producto.imagenUrl || "",
      talla: producto.talla,
      destacado: producto.destacado ?? false,
      categoria: {
        id: producto.categoria.id,
        nombre: producto.categoria.nombre,
      },
    });

    setPrecioTexto(producto.precio ? String(producto.precio) : "");

    setArchivoImagen(null);
    seleccionImagenRef.current += 1;
    setValidandoImagen(false);
    setErrorImagen("");

    if (inputImagenRef.current) {
      inputImagenRef.current.value = "";
    }

    setTallas([
      {
        talla: producto.talla,
        stock: String(obtenerStockReal(producto.id)),
      },
    ]);

    setProductoEditando(producto.id);
    setMostrarFormulario(true);
  };

  // Guardar productos y sincronizar inventario
  /** Valida los datos, guarda las variantes y sincroniza sus existencias. */
  const guardarProducto = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (guardando || validandoImagen || errorImagen) return;

    if (tallas.length === 0) {
      await avisar("Debes ingresar al menos una talla.");
      return;
    }

    if (tallas.some((item) => item.stock.trim() === "")) {
      await avisar("Ingresa el stock de cada talla. Puedes escribir 0 si no hay unidades.");
      return;
    }

    const tallasNormalizadas = tallas.map((item) => ({
      talla: item.talla.trim(),
      stock: Number(item.stock),
    }));

    if (tallasNormalizadas.some((item) => !item.talla)) {
      await avisar("Debes completar todas las tallas.");
      return;
    }

    if (
      tallasNormalizadas.some(
        (item) =>
          !Number.isInteger(item.stock) ||
          !Number.isFinite(item.stock) ||
          item.stock < 0
      )
    ) {
      await avisar("El stock debe ser un número entero mayor o igual a cero.");
      return;
    }

    const tallasUnicas = tallasNormalizadas.map((item) =>
      item.talla.toLowerCase()
    );

    if (new Set(tallasUnicas).size !== tallasUnicas.length) {
      await avisar("No puedes ingresar la misma talla más de una vez.");
      return;
    }

    if (
      !formulario.nombre.trim() ||
      !formulario.marca.trim()
    ) {
      await avisar("Completa el nombre y la marca del producto.");
      return;
    }

    // Para registrar, debe existir una imagen seleccionada
    // o una imagen anterior del producto.
    const imagenFinal = formulario.imagenUrl.trim();

    if (!imagenFinal.trim()) {
      await avisar("Debes seleccionar una imagen para la zapatilla.");
      return;
    }

    if (/^(data|blob):/i.test(imagenFinal) || imagenFinal.length > 500) {
      setErrorImagen("Selecciona una foto de public/imagenes. Solo se puede guardar la ruta de la imagen, no su contenido en Base64.");
      return;
    }

    if (
      !Number.isFinite(Number(formulario.precio)) ||
      Number(formulario.precio) <= 0
    ) {
      await avisar("El precio debe ser mayor que cero.");
      return;
    }

    if (cargandoCategorias || errorCategorias || !categoriaSeleccionada) {
      await avisar("Selecciona una categoría válida de la lista antes de guardar.");
      return;
    }

    setGuardando(true);

    try {
      /** Unifica el texto para comparar valores sin diferencias de espacios o mayúsculas. */
      const normalizar = (valor: string) => valor.trim().toLocaleLowerCase("es");
      const modeloExistente = productos.find((producto) =>
        normalizar(producto.nombre) === normalizar(formulario.nombre) &&
        normalizar(producto.marca) === normalizar(formulario.marca)
      );
      const payload: ProductoPayload = {
        nombre: formulario.nombre.trim(),
        marca: formulario.marca.trim(),
        color: formulario.color.trim(),
        precio: Number(formulario.precio),
        stock: tallasNormalizadas.reduce((total, variante) => total + variante.stock, 0),

        // Se envía únicamente la ruta corta; nunca el archivo ni su Base64.
        imagenUrl: imagenFinal,

        talla: tallasNormalizadas[0].talla,
        destacado: Boolean(formulario.destacado),
        categoria: {
          id: categoriaSeleccionada.id,
          nombre: categoriaSeleccionada.nombre,
        },
      };

      // Un modelo de catálogo puede tener muchas tallas de inventario.
      // Reutilizar también el modelo de un intento anterior si falló el stock.
      let zapatillaId: number;
      if (productoEditando !== null) {
        await actualizar(productoEditando, payload);
        zapatillaId = productoEditando;
      } else if (modeloExistente) {
        zapatillaId = modeloExistente.id;
      } else {
        const nuevoProducto = await crear(payload);
        zapatillaId = nuevoProducto.id;
      }

      for (const variante of tallasNormalizadas) {
        try {
          await InventarioService.actualizarStock(zapatillaId, variante.talla, variante.stock);
        } catch (err: unknown) {
          const datos = isAxiosError<{ message?: string; error?: string }>(err)
            ? err.response?.data
            : undefined;
          const detalle = datos?.message || datos?.error ||
            (err instanceof Error ? err.message : "Comprueba los datos y la conexión.");
          throw new Error(`El modelo está registrado, pero no se pudo guardar el stock de la talla ${variante.talla}: ${detalle}`, { cause: err });
        }
      }

      await cargarInventario();

      await avisar(
        productoEditando !== null
          ? "Producto actualizado correctamente."
          : modeloExistente
            ? "Tallas e inventario guardados en el modelo existente. La ficha del modelo no se ha modificado."
            : "Modelo y tallas registrados correctamente."
      );

      limpiarFormulario();
    } catch (err) {
      console.error(
        "Error al guardar producto o actualizar inventario:",
        err
      );

      await avisar(
        err instanceof Error
          ? err.message
          : "No se pudieron guardar los productos."
      );

      await cargarInventario();
    } finally {
      setGuardando(false);
    }
  };

  // Eliminar producto
  /** Elimina el producto seleccionado y actualiza la información mostrada. */
  const eliminarProducto = async (id: number) => {
    const aceptado = await confirmar(
      "¿Estás seguro de que deseas eliminar este producto? También se eliminarán todas sus tallas, existencias y movimientos de inventario. Esta acción no se puede deshacer."
    );

    if (!aceptado) return;

    try {
      const resultado = await eliminar(id);

      if (resultado) {
        await avisar("Producto eliminado correctamente.", "Producto eliminado");
        await cargarInventario();
      }
    } catch (err) {
      console.error("Error al eliminar producto:", err);
      await avisar("No se pudo eliminar el producto.", "No se pudo eliminar");
    }
  };

  // Indicadores
  const totalUnidades = productos.reduce(
    (total, producto) =>
      total + obtenerStockReal(producto.id),
    0
  );

  const productosSinStock = productos.filter(
    (producto) => obtenerStockReal(producto.id) <= 0
  ).length;

  const productosDestacados = productos.filter(
    (producto) => producto.destacado === true
  ).length;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* ENCABEZADO */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Gestión de productos
          </h1>

          <p className="mt-1 text-gray-500">
            Administra las zapatillas disponibles en UrbanStep.
          </p>
        </div>

        <button
          onClick={() => {
            limpiarFormulario();
            setMostrarFormulario(true);
          }}
          className="rounded-lg bg-black px-5 py-3 font-semibold text-white hover:bg-gray-800"
        >
          + Agregar zapatilla
        </button>
      </div>

      {/* RESUMEN */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total de productos</p>
          <p className="mt-2 text-3xl font-bold">
            {productos.length}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Unidades en stock</p>
          <p className="mt-2 text-3xl font-bold">
            {cargandoInventario ? "..." : totalUnidades}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Productos sin stock</p>
          <p className="mt-2 text-3xl font-bold text-red-600">
            {cargandoInventario ? "..." : productosSinStock}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Destacados en Home</p>
          <p className="mt-2 text-3xl font-bold text-green-600">
            {productosDestacados}
          </p>
        </div>
      </div>

      {/* FORMULARIO */}
      {mostrarFormulario && (
        <div className="mb-8 rounded-xl border bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold">
              {productoEditando !== null
                ? "Editar zapatilla"
                : "Registrar nueva zapatilla"}
            </h2>

            <button
              type="button"
              onClick={limpiarFormulario}
              className="text-gray-500 hover:text-black"
            >
              ✕ Cerrar
            </button>
          </div>

          <form onSubmit={guardarProducto}>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* NOMBRE */}
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Nombre
                </label>

                <input
                  required
                  value={formulario.nombre}
                  onChange={(e) =>
                    cambiarCampo("nombre", e.target.value)
                  }
                  className="w-full rounded-lg border p-3 outline-none focus:border-black"
                  placeholder="Ej: Air Max 90"
                />
              </div>

              {/* MARCA */}
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Marca
                </label>

                <input
                  required
                  value={formulario.marca}
                  onChange={(e) =>
                    cambiarCampo("marca", e.target.value)
                  }
                  className="w-full rounded-lg border p-3 outline-none focus:border-black"
                  placeholder="Ej: Nike"
                />
              </div>

              {/* COLOR */}
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Color
                </label>

                <input
                  required
                  value={formulario.color}
                  onChange={(e) =>
                    cambiarCampo("color", e.target.value)
                  }
                  className="w-full rounded-lg border p-3 outline-none focus:border-black"
                  placeholder="Ej: Blanco y negro"
                />
              </div>

              {/* PRECIO */}
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Precio
                </label>

                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="Ej: 49990"
                  value={precioTexto}
                  onChange={(e) => {
                    const valor = e.target.value;
                    setPrecioTexto(valor);
                    cambiarCampo(
                      "precio",
                      valor === "" ? 0 : Number(valor)
                    );
                  }}
                  className="w-full rounded-lg border p-3 outline-none focus:border-black"
                />
              </div>

              {/* CATEGORÍA */}
              <div className="md:col-span-2">
                <label htmlFor="categoria-producto" className="mb-1 block text-sm font-medium">
                  Categoría
                </label>

                <select
                  id="categoria-producto"
                  required
                  value={formulario.categoria.id || ""}
                  disabled={cargandoCategorias || guardando || Boolean(errorCategorias) || categorias.length === 0}
                  onChange={(e) => {
                    const categoria = categorias.find((item) => item.id === Number(e.target.value));
                    setFormulario((actual) => ({
                      ...actual,
                      categoria: categoria
                        ? { id: categoria.id, nombre: categoria.nombre }
                        : { ...formularioInicial.categoria },
                    }));
                  }}
                  className="w-full rounded-lg border bg-white p-3 outline-none focus:border-black disabled:bg-gray-100 disabled:text-gray-500"
                  aria-describedby={errorCategorias ? "error-categorias" : undefined}
                >
                  <option value="" disabled>
                    {cargandoCategorias ? "Cargando categorías..." : "Selecciona una categoría"}
                  </option>
                  {formulario.categoria.id > 0 && !categoriaSeleccionada && (
                    <option value={formulario.categoria.id} disabled>
                      Categoría no disponible: selecciona otra
                    </option>
                  )}
                  {categorias.map((categoria) => (
                    <option key={categoria.id} value={categoria.id}>
                      {categoria.nombre}
                    </option>
                  ))}
                </select>
                {errorCategorias ? (
                  <div className="mt-2 text-sm">
                    <p id="error-categorias" role="alert" className="text-red-600">{errorCategorias}</p>
                    <button type="button" onClick={cargarCategorias} disabled={cargandoCategorias} className="mt-1 underline disabled:opacity-50">
                      Reintentar cargar categorías
                    </button>
                  </div>
                ) : !cargandoCategorias && categorias.length === 0 ? (
                  <p role="status" className="mt-2 text-sm text-amber-700">
                    No hay categorías disponibles. Debe existir al menos una categoría para registrar zapatillas.
                  </p>
                ) : (
                  <p className="mt-2 text-xs text-gray-500">El ID y el nombre se guardan automáticamente según la categoría elegida.</p>
                )}
              </div>

              {/* SELECCIONAR IMAGEN */}
              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium">
                  Imagen de la zapatilla
                </label>

                <input
                  ref={inputImagenRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={seleccionarImagen}
                  disabled={guardando}
                  className="hidden"
                />

                {formulario.imagenUrl && (
                  <div className="mb-4">
                    <img
                      src={formulario.imagenUrl}
                      alt="Vista previa de zapatilla"
                      className="h-44 w-44 rounded-xl border bg-gray-50 object-contain p-2"
                    />

                    <p className="mt-2 text-sm text-gray-500">
                      {archivoImagen?.name ||
                        "Imagen actual del producto"}
                    </p>
                    <p className="mt-1 break-all text-xs text-gray-500">
                      Ruta que se guardará: {formulario.imagenUrl}
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => inputImagenRef.current?.click()}
                  disabled={guardando}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-300 p-5 font-semibold text-gray-700 transition hover:border-black hover:bg-gray-50 disabled:opacity-50"
                >
                  <span className="text-xl">📷</span>

                  {archivoImagen
                    ? "Cambiar zapatilla"
                    : "Seleccionar zapatilla"}
                </button>

                <p className="mt-2 text-xs text-gray-500">
                  Copia primero la fotografía en urbanstep/public/imagenes y
                  luego selecciona ese archivo. Se guardará su ruta, no la imagen
                  en Base64. Formatos JPG, PNG o WEBP. Tamaño máximo: 5 MB.
                </p>
                {validandoImagen && (
                  <p role="status" className="mt-2 text-sm text-gray-500">
                    Comprobando la imagen en /imagenes/...
                  </p>
                )}
                {errorImagen && (
                  <p role="alert" className="mt-2 text-sm text-red-600">
                    {errorImagen}
                  </p>
                )}
              </div>

              {/* TALLAS Y STOCK */}
              <div className="md:col-span-2">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      Tallas y stock
                    </h3>

                    <p className="text-sm text-gray-500">
                      Agrega las tallas disponibles para esta zapatilla.
                    </p>
                  </div>

                  <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-700">
                    Stock total: {stockTotal}
                  </span>
                </div>

                <div className="space-y-3">
                  {tallas.map((item, indice) => (
                    <div
                      key={indice}
                      className="grid grid-cols-1 items-end gap-3 rounded-lg border bg-gray-50 p-4 sm:grid-cols-[1fr_1fr_auto]"
                    >
                      <div>
                        <label className="mb-1 block text-sm font-medium">
                          Talla
                        </label>

                        <input
                          required
                          type="number"
                          min="1"
                          value={item.talla}
                          onChange={(e) =>
                            cambiarTalla(
                              indice,
                              "talla",
                              e.target.value
                            )
                          }
                          className="w-full rounded-lg border bg-white p-3 outline-none focus:border-black"
                          placeholder="Ej: 38"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-sm font-medium">
                          Stock
                        </label>

                        <input
                          required
                          type="number"
                          min="0"
                          step="1"
                          value={item.stock}
                          inputMode="numeric"
                          onFocus={(e) => e.currentTarget.select()}
                          onChange={(e) =>
                            cambiarTalla(
                              indice,
                              "stock",
                              e.target.value
                            )
                          }
                          className="w-full rounded-lg border bg-white p-3 outline-none focus:border-black"
                          placeholder="Ej: 10"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => eliminarTalla(indice)}
                        disabled={tallas.length === 1}
                        className="rounded-lg border border-red-200 px-4 py-3 font-medium text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Eliminar
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={agregarTalla}
                  className="mt-3 rounded-lg border border-dashed border-gray-400 px-4 py-3 font-semibold text-gray-700 hover:border-black hover:bg-gray-50"
                >
                  + Agregar otra talla
                </button>

                <p className="mt-2 text-xs text-gray-500">
                  Puedes ingresar stock 0 para una talla sin unidades disponibles.
                </p>
              </div>

              {/* DESTACADO */}
              <div className="md:col-span-2">
                <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-4 hover:bg-gray-50">
                  <input
                    type="checkbox"
                    checked={formulario.destacado ?? false}
                    onChange={(e) =>
                      cambiarCampo("destacado", e.target.checked)
                    }
                    className="h-5 w-5 accent-black"
                  />

                  <div>
                    <p className="font-semibold">
                      Mostrar en el Home
                    </p>

                    <p className="text-sm text-gray-500">
                      Activa esta opción para mostrar la zapatilla en
                      la página principal. Si la desactivas, seguirá
                      apareciendo en el catálogo.
                    </p>
                  </div>
                </label>
              </div>
            </div>

            {/* BOTONES */}
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={guardando || validandoImagen || Boolean(errorImagen) || cargandoCategorias || Boolean(errorCategorias) || categorias.length === 0}
                className="rounded-lg bg-black px-6 py-3 font-semibold text-white hover:bg-gray-800 disabled:opacity-50"
              >
                {validandoImagen
                  ? "Comprobando imagen..."
                  : guardando
                  ? "Guardando..."
                  : productoEditando !== null
                    ? "Guardar cambios"
                    : "Registrar producto"}
              </button>

              <button
                type="button"
                onClick={limpiarFormulario}
                className="rounded-lg border px-6 py-3 font-semibold text-gray-700 hover:bg-gray-100"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ERRORES */}
      {error && (
        <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      {errorInventario && (
        <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          {errorInventario}
        </div>
      )}

      {/* TABLA */}
      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
        <div className="border-b p-5">
          <h2 className="text-lg font-bold">
            Productos registrados
          </h2>
        </div>

        {cargando ? (
          <p className="p-8 text-center text-gray-500">
            Cargando productos...
          </p>
        ) : productos.length === 0 ? (
          <p className="p-8 text-center text-gray-500">
            No hay productos registrados en el catálogo.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-100 text-gray-600">
                <tr>
                  <th className="p-4">Imagen</th>
                  <th className="p-4">Producto</th>
                  <th className="p-4">Marca</th>
                  <th className="p-4">Talla</th>
                  <th className="p-4">Precio</th>
                  <th className="p-4">Stock</th>
                  <th className="p-4">Categoría</th>
                  <th className="p-4">Home</th>
                  <th className="p-4">Acciones</th>
                </tr>
              </thead>

              <tbody>
                {productos.map((producto) => {
                  const stockReal = obtenerStockReal(producto.id);

                  return (
                    <tr
                      key={producto.id}
                      className="border-t hover:bg-gray-50"
                    >
                      <td className="p-4">
                        <img
                          src={
                            producto.imagenUrl ||
                            "/imagenes/sin-imagen.png"
                          }
                          alt={producto.nombre}
                          onError={(e) => {
                            e.currentTarget.src =
                              "/imagenes/sin-imagen.png";
                          }}
                          className="h-14 w-14 rounded-lg object-cover"
                        />
                      </td>

                      <td className="p-4 font-semibold">
                        {producto.nombre}

                        <p className="text-xs font-normal text-gray-500">
                          {producto.color}
                        </p>
                      </td>

                      <td className="p-4">{producto.marca}</td>
                      <td className="p-4">{producto.talla}</td>

                      <td className="p-4">
                        ${producto.precio.toLocaleString("es-CL")}
                      </td>

                      <td className="p-4">
                        <span
                          className={
                            stockReal > 0
                              ? "rounded-full bg-green-100 px-3 py-1 text-green-700"
                              : "rounded-full bg-red-100 px-3 py-1 text-red-700"
                          }
                        >
                          {cargandoInventario ? "..." : stockReal}
                        </span>
                      </td>

                      <td className="p-4">
                        {producto.categoria?.nombre}
                      </td>

                      <td className="p-4">
                        {producto.destacado ? (
                          <span className="rounded-full bg-green-100 px-3 py-1 text-green-700">
                            Sí
                          </span>
                        ) : (
                          <span className="rounded-full bg-gray-100 px-3 py-1 text-gray-600">
                            No
                          </span>
                        )}
                      </td>

                      <td className="p-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => editarProducto(producto)}
                            className="rounded-lg bg-blue-100 px-3 py-2 text-blue-700 hover:bg-blue-200"
                          >
                            Editar
                          </button>

                          <button
                            onClick={() => eliminarProducto(producto.id)}
                            className="rounded-lg bg-red-100 px-3 py-2 text-red-700 hover:bg-red-200"
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
