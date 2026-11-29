/** Presenta la página de login y coordina sus acciones y estados. */

import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { isAxiosError } from "axios";
import { LogIn, ArrowLeft, Eye, EyeOff } from "lucide-react";
import UsuariosService from "../../../services/UsuariosService";
import { guardarSesion } from "../../../lib/auth";

/** Presenta la página de login y coordina sus acciones y estados. */
export default function LoginPage() {
  const navigate = useNavigate();
  const [parametros] = useSearchParams();

  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  /** Comprueba las credenciales y devuelve o guarda la sesión recibida. */
  const iniciarSesion = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    try {
      setCargando(true);

      const usuario = await UsuariosService.iniciarSesion({
        correo,
        password,
      });

      // Normalizar el rol recibido
      const rol = usuario.rol?.trim().toUpperCase();

      // Guardar sesión
      guardarSesion(usuario);

      // Redirigir según el tipo de usuario
      if (rol === "ADMIN" || rol === "ADMINISTRADOR") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/", { replace: true });
      }

    } catch (err: unknown) {
      console.error("Error al iniciar sesión:", err);

      setError(
        isAxiosError<{ message?: string; error?: string }>(err)
          ? !err.response
            ? "No se pudo conectar con el servicio de usuarios. Comprueba que el Gateway y usuarios estén iniciados."
            : err.response.status >= 500
              ? "El servicio de autenticación no está disponible. Revisa que usuarios esté iniciado y tenga configurada JWT_SECRET."
              : err.response.data?.message || err.response.data?.error || "Correo o contraseña incorrectos."
          : err instanceof Error ? err.message : "No se pudo iniciar sesión."
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F5F3EF] px-4 py-10">
      <div className="mx-auto max-w-md">

        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-[#77716A] hover:text-[#393632]"
        >
          <ArrowLeft size={18} />
          Volver a la tienda
        </Link>

        <section className="rounded-2xl bg-white p-8 shadow-sm">

          <div className="mb-7 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#E5E0D8]">
              <LogIn size={26} className="text-[#766B5D]" />
            </div>

            <h1 className="text-2xl font-bold text-[#393632]">
              Bienvenido a UrbanStep
            </h1>

            <p className="mt-2 text-sm text-[#77716A]">
              Ingresa a tu cuenta para continuar.
            </p>
          </div>

          {parametros.get("expirada") === "1" && (
            <p role="status" className="mb-5 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
              Tu sesión ha caducado. Inicia sesión nuevamente.
            </p>
          )}
          <form onSubmit={iniciarSesion} className="space-y-5">

            <div>
              <label className="mb-1 block text-sm font-medium">
                Correo electrónico
              </label>

              <input
                required
                type="email"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                placeholder="correo@ejemplo.com"
                className="w-full rounded-lg border border-[#E5E0D8] px-4 py-3 outline-none focus:border-[#766B5D]"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Contraseña
              </label>

              <div className="relative">
                <input
                  required
                  type={mostrarPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ingresa tu contraseña"
                  className="w-full rounded-lg border border-[#E5E0D8] px-4 py-3 pr-12 outline-none focus:border-[#766B5D]"
                />

                <button
                  type="button"
                  onClick={() => setMostrarPassword(!mostrarPassword)}
                  className="absolute right-3 top-3 text-[#77716A]"
                  aria-label="Mostrar u ocultar contraseña"
                >
                  {mostrarPassword ? (
                    <EyeOff size={20} />
                  ) : (
                    <Eye size={20} />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={cargando}
              className="w-full rounded-lg bg-[#393632] py-3 font-semibold text-white transition hover:bg-[#766B5D] disabled:opacity-50"
            >
              {cargando ? "Ingresando..." : "Iniciar sesión"}
            </button>

          </form>

          <p className="mt-6 text-center text-sm text-[#77716A]">
            ¿No tienes una cuenta?{" "}
            <Link
              to="/registro"
              className="font-semibold text-[#766B5D] hover:underline"
            >
              Regístrate aquí
            </Link>
          </p>

        </section>
      </div>
    </main>
  );
}
