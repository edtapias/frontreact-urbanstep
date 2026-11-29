/** Presenta la página de usuarios admin y coordina sus acciones y estados. */

import { useState } from "react";
import type { FormEvent } from "react";
import { isAxiosError } from "axios";
import { Search, Users, RefreshCw, KeyRound, X } from "lucide-react";
import { useUsuarios, type UsuarioAdmin } from "../../../hooks/useUsuarios";
import { useDialogos } from "../../../hooks/useDialogos";
import CuadroDialogo from "../../../components/CuadroDialogo";
/** Presenta la página de usuarios admin y coordina sus acciones y estados. */
export default function UsuariosAdminPage() {
  const { avisar } = useDialogos();
  const {
    usuarios,
    cargando,
    error,
    buscarUsuarios,
    cargarUsuarios,
    cambiarPasswordUsuario,
  } = useUsuarios();

  const [busqueda, setBusqueda] = useState("");
  const [usuarioPassword, setUsuarioPassword] = useState<UsuarioAdmin | null>(null);
  const [password, setPassword] = useState("");
  const [confirmacionPassword, setConfirmacionPassword] = useState("");
  const [guardandoPassword, setGuardandoPassword] = useState(false);
  const [errorPassword, setErrorPassword] = useState("");

  /** Abre el formulario del usuario y limpia las contraseñas anteriores. */
  const abrirPassword = (usuario: UsuarioAdmin) => {
    setPassword("");
    setConfirmacionPassword("");
    setErrorPassword("");
    setUsuarioPassword(usuario);
  };

  /** Cierra el formulario y borra las contraseñas si no hay una solicitud pendiente. */
  const cerrarPassword = () => {
    if (guardandoPassword) return;
    setUsuarioPassword(null);
    setPassword("");
    setConfirmacionPassword("");
    setErrorPassword("");
  };

  /** Valida ambas contraseñas y solicita el cambio mediante el Gateway. */
  const guardarPassword = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (!usuarioPassword?.id || guardandoPassword) return;
    setErrorPassword("");
    if (!password.trim() || password.length < 8) {
      setErrorPassword("La contraseña debe tener al menos 8 caracteres.");
      return;
    }
    if (new TextEncoder().encode(password).length > 72) {
      setErrorPassword("La contraseña no puede superar los 72 bytes.");
      return;
    }
    if (password !== confirmacionPassword) {
      setErrorPassword("Las contraseñas no coinciden.");
      return;
    }
    try {
      setGuardandoPassword(true);
      await cambiarPasswordUsuario(usuarioPassword.id, password);
      setUsuarioPassword(null);
      setPassword("");
      setConfirmacionPassword("");
      await avisar("La contraseña del usuario se ha actualizado correctamente.", "Contraseña actualizada");
    } catch (err: unknown) {
      const datos = isAxiosError<{ message?: string; error?: string; password?: string }>(err)
        ? err.response?.data : undefined;
      setErrorPassword(datos?.message || datos?.error || datos?.password || "No se pudo cambiar la contraseña. Comprueba la conexión y tus permisos.");
    } finally {
      setGuardandoPassword(false);
    }
  };

  /** Busca los registros que coinciden con el criterio recibido. */
  const buscar = () => {
    buscarUsuarios(busqueda);
  };

  return (
    <div className="space-y-8">

      <div>
        <h2 className="text-3xl font-black">Usuarios</h2>
        <p className="mt-2 text-sm text-[#91897F]">
          Administra las cuentas registradas en UrbanStep.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <Users className="text-[#766B5D]" size={25} />
            <span className="text-sm text-[#91897F]">
              Total de usuarios
            </span>
          </div>

          <p className="mt-4 text-3xl font-black">
            {usuarios.length}
          </p>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm">

        <div className="mb-6 flex flex-col gap-3 md:flex-row">
          <div className="flex flex-1 items-center gap-2 rounded-xl border px-4">
            <Search size={20} className="text-gray-400" />

            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") buscar();
              }}
              placeholder="Buscar por nombre, correo o RUT..."
              className="w-full py-3 outline-none"
            />
          </div>

          <button
            onClick={buscar}
            className="rounded-xl bg-[#393632] px-6 py-3 text-white"
          >
            Buscar
          </button>

          <button
            onClick={() => {
              setBusqueda("");
              cargarUsuarios();
            }}
            className="flex items-center justify-center gap-2 rounded-xl border px-5 py-3"
          >
            <RefreshCw size={17} />
            Actualizar
          </button>
        </div>

        {error && (
          <p className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </p>
        )}

        {cargando ? (
          <p className="py-10 text-center text-gray-500">
            Cargando usuarios...
          </p>
        ) : usuarios.length === 0 ? (
          <p className="py-10 text-center text-gray-500">
            No se encontraron usuarios.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b text-[#91897F]">
                  <th className="p-4">RUT</th>
                  <th className="p-4">Nombre</th>
                  <th className="p-4">Correo</th>
                  <th className="p-4">Rol</th>
                  <th className="p-4">Estado</th>
                  <th className="p-4">Acciones</th>
                </tr>
              </thead>

              <tbody>
                {usuarios.map((usuario, index) => (
                  <tr
                    key={usuario.id ?? usuario.rut ?? index}
                    className="border-b last:border-0"
                  >
                    <td className="p-4">{usuario.rut}</td>
                    <td className="p-4 font-semibold">
                      {[usuario.nombre, usuario.apellidoPaterno, usuario.apellidoMaterno].filter(Boolean).join(" ")}
                    </td>
                    <td className="p-4">{usuario.correo}</td>
                    <td className="p-4">
                      {usuario.rol ?? "Cliente"}
                    </td>
                    <td className="p-4">
                      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                        {usuario.activo === false
                          ? "Inactivo"
                          : "Activo"}
                      </span>
                    </td>
                    <td className="p-4">
                      <button
                        type="button"
                        onClick={() => abrirPassword(usuario)}
                        disabled={!usuario.id || guardandoPassword}
                        className="flex items-center gap-2 whitespace-nowrap rounded-lg border border-[#E5E0D8] px-3 py-2 font-medium hover:bg-[#F5F3EF] disabled:opacity-50"
                      >
                        <KeyRound size={16} />
                        Cambiar contraseña
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>
      {usuarioPassword && (
        <CuadroDialogo
          abierto={Boolean(usuarioPassword)}
          alCambiar={(abierto) => { if (!abierto) cerrarPassword(); }}
          titulo="Cambiar contraseña de usuario"
          descripcion={`Establece una nueva contraseña para ${usuarioPassword.nombre}. Solo un administrador puede realizar esta acción.`}
        >
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold">Cambiar contraseña</h2>
              <p className="mt-1 text-sm text-[#77716A]">{usuarioPassword.nombre} · {usuarioPassword.correo}</p>
            </div>
            <button type="button" aria-label="Cerrar cambio de contraseña" onClick={cerrarPassword} disabled={guardandoPassword} className="rounded p-1 disabled:opacity-50">
              <X size={22} />
            </button>
          </div>
          <form onSubmit={guardarPassword} noValidate className="space-y-4">
            <div>
              <label htmlFor="nueva-password-admin" className="mb-1 block text-sm font-medium">Nueva contraseña</label>
              <input id="nueva-password-admin" type="password" autoComplete="new-password" minLength={8} maxLength={72}
                value={password} onChange={(e) => setPassword(e.target.value)} disabled={guardandoPassword}
                className="w-full rounded-lg border p-3 outline-none focus:border-[#766B5D]" required />
            </div>
            <div>
              <label htmlFor="confirmar-password-admin" className="mb-1 block text-sm font-medium">Confirmar nueva contraseña</label>
              <input id="confirmar-password-admin" type="password" autoComplete="new-password" minLength={8} maxLength={72}
                value={confirmacionPassword} onChange={(e) => setConfirmacionPassword(e.target.value)} disabled={guardandoPassword}
                className="w-full rounded-lg border p-3 outline-none focus:border-[#766B5D]" required />
            </div>
            <p className="text-xs text-[#77716A]">Mínimo 8 caracteres. No necesitas conocer la contraseña anterior.</p>
            {errorPassword && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{errorPassword}</p>}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={cerrarPassword} disabled={guardandoPassword} className="rounded-lg border px-4 py-2 disabled:opacity-50">Cancelar</button>
              <button type="submit" disabled={guardandoPassword} className="rounded-lg bg-[#393632] px-4 py-2 font-semibold text-white disabled:opacity-50">
                {guardandoPassword ? "Guardando..." : "Guardar contraseña"}
              </button>
            </div>
          </form>
        </CuadroDialogo>
      )}
    </div>
  );
}
