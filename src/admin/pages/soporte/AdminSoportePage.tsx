import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Eye, Inbox, Loader2, RefreshCw, Search, Send, X } from "lucide-react";
import CuadroDialogo from "../../../components/CuadroDialogo";
import SoporteService, { mensajeErrorSoporte, type RespuestaSoporte, type SolicitudSoporte } from "../../../services/SoporteService";

const estados: Record<string, string> = {
  PENDIENTE: "Pendiente",
  EN_REVISION: "En revisión",
  RESPONDIDA: "Respondida",
  CERRADA: "Cerrada",
};

/** Compara consultas sin distinguir mayúsculas ni tildes. */
function normalizar(valor: string): string {
  return valor.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

/** Muestra fechas del servicio y tolera registros antiguos sin una fecha válida. */
function formatoFecha(valor?: string | null): string {
  if (!valor) return "Sin fecha";
  const fecha = new Date(valor);
  return Number.isNaN(fecha.getTime()) ? "Sin fecha" : fecha.toLocaleString("es-CL");
}

/** Consulta, filtra y presenta los mensajes de soporte enviados a la tienda. */
export default function AdminSoportePage() {
  const [solicitudes, setSolicitudes] = useState<SolicitudSoporte[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const [busqueda, setBusqueda] = useState("");
  const [estado, setEstado] = useState("TODOS");
  const [seleccionada, setSeleccionada] = useState<SolicitudSoporte | null>(null);

  // Cancela consultas pendientes al cambiar de página o iniciar otra carga.
  useEffect(() => {
    const controlador = new AbortController();

    /** Carga únicamente la bandeja administrativa y descarta respuestas después de abandonar la página. */
    async function cargarSolicitudes() {
      try {
        const datos = await SoporteService.listarAdmin(controlador.signal);
        if (!controlador.signal.aborted) setSolicitudes([...datos].sort((a, b) => b.id - a.id));
      } catch (err: unknown) {
        if (!controlador.signal.aborted) {
          setSolicitudes([]);
          setSeleccionada(null);
          setError(mensajeErrorSoporte(err, "No se pudieron cargar las consultas. Comprueba que soporte esté disponible."));
        }
      } finally {
        if (!controlador.signal.aborted) setCargando(false);
      }
    }

    void cargarSolicitudes();
    return () => controlador.abort();
  }, [revision]);

  /** Recarga la bandeja sin modificar los mensajes ni sus estados. */
  function actualizar() {
    if (cargando) return;
    setCargando(true);
    setError("");
    setSeleccionada(null);
    setRevision(actual => actual + 1);
  }

  /** Refleja el estado guardado después de responder sin cerrar el detalle de la consulta. */
  function marcarRespondida(id: number, nuevoEstado: string) {
    setSolicitudes(actuales => actuales.map(solicitud => solicitud.id === id ? { ...solicitud, estado: nuevoEstado } : solicitud));
    setSeleccionada(actual => actual?.id === id ? { ...actual, estado: nuevoEstado } : actual);
  }

  const texto = normalizar(busqueda);
  const filtradas = solicitudes.filter(solicitud =>
    (estado === "TODOS" || solicitud.estado === estado) &&
    normalizar([solicitud.id, solicitud.nombre, solicitud.correo, solicitud.asunto, solicitud.categoria, solicitud.mensaje].join(" ")).includes(texto)
  );
  const pendientes = solicitudes.filter(solicitud => solicitud.estado === "PENDIENTE").length;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black">Consultas de soporte</h2>
          <p className="mt-2 text-sm text-[#77716A]">Revisa los mensajes enviados desde el formulario de la tienda.</p>
        </div>
        <button type="button" onClick={actualizar} disabled={cargando}
          className="inline-flex items-center gap-2 rounded-xl border bg-white px-4 py-3 text-sm font-semibold disabled:opacity-50">
          <RefreshCw size={18} className={cargando ? "animate-spin" : ""} /> Actualizar
        </button>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm text-[#77716A]">Consultas registradas</p>
          <p className="mt-2 text-3xl font-black">{cargando || error ? "—" : solicitudes.length}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm text-[#77716A]">Pendientes</p>
          <p className="mt-2 text-3xl font-black">{cargando || error ? "—" : pendientes}</p>
        </div>
      </div>

      <div className="flex flex-col gap-4 rounded-2xl bg-white p-5 shadow-sm sm:flex-row">
        <div className="flex-1">
          <label htmlFor="soporte-busqueda" className="mb-2 block text-sm font-medium">Buscar consulta</label>
          <div className="relative">
            <Search size={18} aria-hidden="true" className="absolute left-3 top-3 text-[#91897F]" />
            <input id="soporte-busqueda" value={busqueda} onChange={e => setBusqueda(e.target.value)}
              placeholder="Nombre, correo, asunto o mensaje"
              className="w-full rounded-lg border py-2.5 pl-10 pr-3 outline-none focus:border-[#766B5D]" />
          </div>
        </div>
        <div>
          <label htmlFor="soporte-estado" className="mb-2 block text-sm font-medium">Estado</label>
          <select id="soporte-estado" value={estado} onChange={e => setEstado(e.target.value)}
            className="w-full rounded-lg border bg-white p-2.5 sm:min-w-44">
            <option value="TODOS">Todos los estados</option>
            {Object.entries(estados).map(([valor, etiqueta]) => <option key={valor} value={valor}>{etiqueta}</option>)}
          </select>
        </div>
      </div>

      {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}

      {cargando ? (
        <div role="status" className="flex items-center justify-center gap-3 rounded-2xl bg-white p-12">
          <Loader2 size={24} className="animate-spin" /> Cargando consultas...
        </div>
      ) : !error && filtradas.length === 0 ? (
        <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
          <Inbox size={38} className="mx-auto mb-4 text-[#766B5D]" />
          <h3 className="text-xl font-bold">{solicitudes.length ? "No hay coincidencias" : "Todavía no hay consultas"}</h3>
          <p className="mt-2 text-sm text-[#77716A]">
            {solicitudes.length ? "Prueba otra búsqueda o estado." : "Las nuevas consultas enviadas desde la tienda aparecerán aquí."}
          </p>
        </div>
      ) : !error && (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Consultas de soporte recibidas</caption>
            <thead className="bg-[#EAE6DF]">
              <tr><th scope="col" className="p-4">Consulta</th><th scope="col" className="p-4">Contacto</th><th scope="col" className="p-4">Estado</th><th scope="col" className="p-4">Detalle</th></tr>
            </thead>
            <tbody>
              {filtradas.map(solicitud => (
                <tr key={solicitud.id} className="border-t border-[#E5E0D8]">
                  <td className="max-w-xs p-4">
                    <p className="break-words font-semibold">#{solicitud.id} · {solicitud.asunto}</p>
                    <p className="mt-1 text-xs text-[#77716A]">{solicitud.categoria} · {formatoFecha(solicitud.fechaCreacion)}</p>
                  </td>
                  <td className="p-4"><p>{solicitud.nombre}</p><p className="mt-1 break-all text-[#77716A]">{solicitud.correo}</p></td>
                  <td className="p-4"><span className="whitespace-nowrap rounded-full bg-[#EAE6DF] px-3 py-1 text-xs font-semibold">{estados[solicitud.estado] ?? solicitud.estado}</span></td>
                  <td className="p-4">
                    <button type="button" onClick={() => setSeleccionada(solicitud)} aria-label={`Ver consulta ${solicitud.id}`}
                      className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border px-3 py-2 font-medium hover:bg-[#F5F3EF]">
                      <Eye size={17} /> Ver consulta
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="border-t p-4 text-xs text-[#77716A]">Mostrando {filtradas.length} de {solicitudes.length} consultas.</p>
        </div>
      )}

      {seleccionada && (
        <DetalleConsulta key={seleccionada.id} consulta={seleccionada}
          alCerrar={() => setSeleccionada(null)} alResponder={marcarRespondida} />
      )}
    </div>
  );
}

/** Presenta el historial y permite responder sin perder el texto cuando falla el envío. */
function DetalleConsulta({ consulta, alCerrar, alResponder }: {
  consulta: SolicitudSoporte;
  alCerrar: () => void;
  alResponder: (id: number, estado: string) => void;
}) {
  const [respuestas, setRespuestas] = useState<RespuestaSoporte[]>([]);
  const [cargandoRespuestas, setCargandoRespuestas] = useState(true);
  const [errorHistorial, setErrorHistorial] = useState("");
  const [revisionHistorial, setRevisionHistorial] = useState(0);
  const [mensaje, setMensaje] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [errorRespuesta, setErrorRespuesta] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const envioPendiente = useRef(false);
  const montado = useRef(false);

  // Evita actualizar el detalle si se abandona la página mientras se guarda una respuesta.
  useEffect(() => {
    montado.current = true;
    return () => { montado.current = false; };
  }, []);

  // Cada consulta carga su propio historial y cancela peticiones al cerrar el detalle.
  useEffect(() => {
    const controlador = new AbortController();

    /** Recupera las respuestas anteriores y las ordena desde la más antigua. */
    async function cargarRespuestas() {
      try {
        const datos = await SoporteService.listarRespuestas(consulta.id, controlador.signal);
        if (!controlador.signal.aborted) setRespuestas([...datos].sort((a, b) => a.id - b.id));
      } catch (err: unknown) {
        if (!controlador.signal.aborted) setErrorHistorial(mensajeErrorSoporte(err, "No se pudo cargar el historial de respuestas."));
      } finally {
        if (!controlador.signal.aborted) setCargandoRespuestas(false);
      }
    }

    void cargarRespuestas();
    return () => controlador.abort();
  }, [consulta.id, revisionHistorial]);

  /** Reintenta cargar el historial sin borrar la respuesta que se está escribiendo. */
  function actualizarHistorial() {
    if (enviando || cargandoRespuestas) return;
    setCargandoRespuestas(true);
    setErrorHistorial("");
    setRevisionHistorial(actual => actual + 1);
  }

  /** Impide cerrar el formulario mientras el servidor confirma el guardado. */
  function cerrar() {
    if (!envioPendiente.current) alCerrar();
  }

  /** Valida y guarda una respuesta, actualizando el historial únicamente tras confirmación del servidor. */
  async function responder(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (envioPendiente.current || cargandoRespuestas || errorHistorial || consulta.estado === "CERRADA") return;
    const texto = mensaje.trim();
    setErrorRespuesta("");
    setConfirmacion("");
    if (!texto) {
      setErrorRespuesta("Escribe una respuesta antes de enviarla.");
      return;
    }
    if (texto.length > 10000) {
      setErrorRespuesta("La respuesta admite hasta 10000 caracteres.");
      return;
    }

    envioPendiente.current = true;
    setEnviando(true);
    try {
      const guardada = await SoporteService.responder(consulta.id, texto);
      if (!montado.current) return;
      setRespuestas(actuales => [...actuales, guardada].sort((a, b) => a.id - b.id));
      setMensaje("");
      setConfirmacion("Respuesta guardada correctamente.");
      alResponder(consulta.id, guardada.solicitud?.estado ?? "RESPONDIDA");
    } catch (err: unknown) {
      if (montado.current) setErrorRespuesta(mensajeErrorSoporte(err, "No se pudo confirmar el envío. Actualiza el historial antes de reintentar; tu texto se conserva."));
    } finally {
      envioPendiente.current = false;
      if (montado.current) setEnviando(false);
    }
  }

  return (
        <CuadroDialogo abierto titulo={`Consulta #${consulta.id}`} descripcion="Detalle, historial y respuesta administrativa de soporte."
          amplio alCambiar={abierto => { if (!abierto) cerrar(); }}>
          <div className="mb-5 flex items-start justify-between gap-4">
            <div><p className="text-sm text-[#77716A]">Consulta #{consulta.id}</p><h3 className="mt-1 break-words text-xl font-bold">{consulta.asunto}</h3></div>
            <button type="button" onClick={cerrar} disabled={enviando} aria-label="Cerrar consulta" className="rounded p-1 hover:bg-[#F5F3EF] disabled:opacity-50"><X size={22} /></button>
          </div>
          <dl className="grid gap-4 rounded-xl bg-[#F5F3EF] p-4 text-sm sm:grid-cols-2">
            <div><dt className="text-[#77716A]">Nombre</dt><dd className="mt-1 break-words">{consulta.nombre}</dd></div>
            <div><dt className="text-[#77716A]">Correo</dt><dd className="mt-1 break-all">{consulta.correo}</dd></div>
            <div><dt className="text-[#77716A]">Categoría</dt><dd className="mt-1">{consulta.categoria}</dd></div>
            <div><dt className="text-[#77716A]">Estado</dt><dd className="mt-1">{estados[consulta.estado] ?? consulta.estado}</dd></div>
            <div><dt className="text-[#77716A]">Fecha</dt><dd className="mt-1">{formatoFecha(consulta.fechaCreacion)}</dd></div>
            <div><dt className="text-[#77716A]">Cliente</dt><dd className="mt-1">{consulta.clienteId ? `#${consulta.clienteId}` : "Consulta de visitante"}</dd></div>
          </dl>
          <h4 className="mb-2 mt-6 font-semibold">Mensaje</h4>
          <p className="whitespace-pre-wrap break-words rounded-xl border p-4 text-sm leading-7">{consulta.mensaje}</p>

          <section aria-labelledby="historial-respuestas-titulo" className="mt-6 border-t pt-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h4 id="historial-respuestas-titulo" className="font-semibold">Respuestas registradas</h4>
              <button type="button" onClick={actualizarHistorial} disabled={cargandoRespuestas || enviando}
                className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm disabled:opacity-50">
                <RefreshCw size={15} /> Actualizar historial
              </button>
            </div>
            {cargandoRespuestas ? (
              <p role="status" className="flex items-center gap-2 text-sm text-[#77716A]"><Loader2 size={18} className="animate-spin" /> Cargando respuestas...</p>
            ) : errorHistorial ? (
              <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{errorHistorial}</p>
            ) : respuestas.length === 0 ? (
              <p className="text-sm text-[#77716A]">Esta consulta todavía no tiene respuestas.</p>
            ) : (
              <ol className="space-y-3">
                {respuestas.map(respuesta => (
                  <li key={respuesta.id} className="rounded-xl bg-[#F5F3EF] p-4">
                    <p className="text-xs text-[#77716A]">{respuesta.administradorId ? `Administrador #${respuesta.administradorId}` : "Equipo de soporte"} · {formatoFecha(respuesta.fechaRespuesta)}</p>
                    <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7">{respuesta.mensaje}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>

          {consulta.estado === "CERRADA" ? (
            <p className="mt-6 rounded-xl bg-[#EAE6DF] p-4 text-sm">Esta consulta está cerrada y no admite nuevas respuestas.</p>
          ) : (
            <form onSubmit={responder} noValidate className="mt-6 space-y-3 border-t pt-5">
              <label htmlFor="respuesta-soporte" className="block font-semibold">Responder consulta</label>
              <textarea id="respuesta-soporte" value={mensaje} onChange={evento => setMensaje(evento.target.value)}
                rows={4} maxLength={10000} required disabled={enviando}
                placeholder="Escribe la respuesta para esta consulta..."
                className="w-full resize-y rounded-xl border p-3 text-sm outline-none focus:border-[#766B5D] disabled:opacity-50" />
              <p className="text-xs text-[#77716A]">La respuesta se guarda en soporte. No se envía un correo automáticamente.</p>
              {errorRespuesta && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{errorRespuesta}</p>}
              {confirmacion && <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800">{confirmacion}</p>}
              <button type="submit" disabled={enviando || cargandoRespuestas || Boolean(errorHistorial)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#393632] px-4 py-2 font-semibold text-white disabled:opacity-50">
                {enviando ? <Loader2 size={17} className="animate-spin" /> : <Send size={17} />}
                {enviando ? "Guardando respuesta..." : "Enviar respuesta"}
              </button>
            </form>
          )}
          <div className="mt-6 flex justify-end"><button type="button" onClick={cerrar} disabled={enviando} className="rounded-lg border px-5 py-2 font-semibold disabled:opacity-50">Cerrar</button></div>
        </CuadroDialogo>
  );
}
