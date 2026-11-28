import type { Inventario } from "../../services/InventarioService";
import type { Zapatilla } from "../../services/CatalogoService";

export interface ModeloInventario {
  clave: string;
  zapatilla?: Zapatilla;
  registros: Inventario[];
}

const normalizar = (valor: string) =>
  valor.trim().replace(/\s+/g, " ").toLocaleLowerCase("es");

export function agruparInventario(
  inventario: Inventario[],
  productos: Zapatilla[]
): ModeloInventario[] {
  const catalogo = new Map(productos.map((producto) => [producto.id, producto]));
  const modelos = new Map<string, ModeloInventario>();

  for (const registro of inventario) {
    const zapatilla = catalogo.get(registro.zapatillaId);
    // La talla y el ID de las variantes antiguas no definen un modelo.
    const clave = zapatilla
      ? JSON.stringify([
          normalizar(zapatilla.nombre),
          normalizar(zapatilla.marca),
          normalizar(zapatilla.color ?? ""),
          zapatilla.categoria?.id ?? null,
        ])
      : `id:${registro.zapatillaId}`;
    let modelo = modelos.get(clave);

    if (!modelo) {
      modelo = { clave, zapatilla, registros: [] };
      modelos.set(clave, modelo);
    } else if (!modelo.zapatilla?.imagenUrl?.trim() && zapatilla?.imagenUrl?.trim()) {
      // Una variante antigua puede no tener foto; usar la de otra talla del modelo.
      modelo.zapatilla = zapatilla;
    }

    modelo.registros.push(registro);
  }

  for (const modelo of modelos.values()) {
    modelo.registros.sort(
      (a, b) =>
        a.talla.localeCompare(b.talla, "es", { numeric: true }) ||
        (a.sucursal ?? "").localeCompare(b.sucursal ?? "", "es")
    );
  }

  return [...modelos.values()];
}
