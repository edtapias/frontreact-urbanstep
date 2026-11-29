/** Presenta el registro con nombre, apellidos, RUT, correo y contraseña. */

import { useState } from "react";
import { isAxiosError } from "axios";
import { Link, useNavigate } from "react-router";
import { UserPlus, ArrowLeft, Eye, EyeOff, CheckCircle2 } from "lucide-react";
import UsuariosService from "../../../services/UsuariosService";

/** Valida los datos personales y permite crear una cuenta de cliente. */
export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ nombre: "", apellidoPaterno: "", apellidoMaterno: "", rut: "", correo: "", password: "" });
  const [mostrar, setMostrar] = useState(false);
  const [confirmacionPassword, setConfirmacionPassword] = useState("");
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [exito, setExito] = useState("");

  /** Actualiza el campo indicado del formulario. */
  const cambiar = (campo: string, valor: string) =>
    setForm({ ...form, [campo]: valor });

  /** Quita caracteres ajenos al RUT y separa su dígito verificador. */
  const formatearRut = (valor: string) => {
    const limpio = valor.replace(/[^0-9kK]/g, "").toUpperCase();
    return limpio.length > 1
      ? `${limpio.slice(0, -1)}-${limpio.slice(-1)}`
      : limpio;
  };

  /** Calcula el dígito verificador y comprueba el formato del RUT. */
  const validarRut = (rut: string) => {
    const limpio = rut.replace(/[^0-9K]/g, "");
    if (!/^\d{7,8}[0-9K]$/.test(limpio)) return false;

    let suma = 0, factor = 2;
    for (let i = limpio.length - 2; i >= 0; i--) {
      suma += Number(limpio[i]) * factor;
      factor = factor === 7 ? 2 : factor + 1;
    }

    const resultado = 11 - (suma % 11);
    const dv = resultado === 11 ? "0" : resultado === 10 ? "K" : String(resultado);
    return limpio.slice(-1) === dv;
  };

  /** Valida y registra los datos enviados. */
  const registrar = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (cargando) return;
    setError("");
    setExito("");

    const datos = {
      nombre: form.nombre.trim(),
      apellidoPaterno: form.apellidoPaterno.trim(),
      apellidoMaterno: form.apellidoMaterno.trim(),
      rut: form.rut.replace(/[^0-9K]/g, ""),
      correo: form.correo.trim().toLowerCase(),
      password: form.password
    };

    if (!datos.nombre) return setError("Ingresa tu nombre.");
    if (!datos.apellidoPaterno) return setError("Ingresa tu apellido paterno.");
    if (!datos.apellidoMaterno) return setError("Ingresa tu apellido materno.");
    if ([datos.nombre, datos.apellidoPaterno, datos.apellidoMaterno].some(valor => valor.length > 100))
      return setError("Cada nombre o apellido admite hasta 100 caracteres.");
    if (!validarRut(datos.rut)) return setError("El RUT ingresado no es válido.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo))
      return setError("Ingresa un correo electrónico válido.");
    if (!datos.password.trim() || datos.password.length < 8)
      return setError("La contraseña debe tener al menos 8 caracteres.");
    if (new TextEncoder().encode(datos.password).length > 72)
      return setError("La contraseña no puede superar los 72 bytes.");
    // Compara las contraseñas exactamente, sin quitar espacios ni enviar la confirmación al servidor.
    if (!confirmacionPassword) return setError("Vuelve a ingresar tu contraseña.");
    if (datos.password !== confirmacionPassword)
      return setError("Las contraseñas no coinciden.");

    try {
      setCargando(true);
      await UsuariosService.registrar(datos);
      setExito("¡Cuenta creada correctamente! Redirigiendo al inicio de sesión...");
      setTimeout(() => navigate("/login"), 1500);
    } catch (err: unknown) {
      const respuesta = isAxiosError<string | { error?: string; message?: string; detail?: string; apellidoPaterno?: string; apellidoMaterno?: string }>(err)
        ? err.response?.data : undefined;
      setError(
        typeof respuesta === "string"
          ? respuesta
          : respuesta?.message || respuesta?.error || respuesta?.detail || respuesta?.apellidoPaterno || respuesta?.apellidoMaterno ||
            "No se pudo crear la cuenta. Comprueba si el RUT o correo ya están registrados."
      );
    } finally {
      setCargando(false);
    }
  };

  const inputClass = "w-full rounded-lg border border-[#E5E0D8] px-4 py-3 outline-none transition focus:border-[#766B5D]";

  return (
    <main className="min-h-screen bg-[#F5F3EF] px-4 py-10">
      <div className="mx-auto max-w-md">
        <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm text-[#77716A] hover:text-[#393632]">
          <ArrowLeft size={18} /> Volver a la tienda
        </Link>

        <section className="rounded-2xl bg-white p-8 shadow-sm">
          <div className="mb-7 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#E5E0D8]">
              <UserPlus size={26} className="text-[#766B5D]" />
            </div>
            <h1 className="text-2xl font-bold text-[#393632]">Crea tu cuenta</h1>
            <p className="mt-2 text-sm text-[#77716A]">
              Únete a UrbanStep y encuentra tus zapatillas favoritas.
            </p>
          </div>

          <form onSubmit={registrar} className="space-y-4">
            {[
              { campo: "nombre", titulo: "Nombre", tipo: "text", placeholder: "Ingresa tu nombre" },
              { campo: "apellidoPaterno", titulo: "Apellido paterno", tipo: "text", placeholder: "Ingresa tu apellido paterno" },
              { campo: "apellidoMaterno", titulo: "Apellido materno", tipo: "text", placeholder: "Ingresa tu apellido materno" },
              { campo: "rut", titulo: "RUT", tipo: "text", placeholder: "12345678-9" },
              { campo: "correo", titulo: "Correo electrónico", tipo: "email", placeholder: "correo@ejemplo.com" }
            ].map(({ campo, titulo, tipo, placeholder }) => (
              <div key={campo}>
                <label className="mb-1 block text-sm font-medium">{titulo}</label>
                <input
                  required
                  type={tipo}
                  value={form[campo as keyof typeof form]}
                  onChange={e => cambiar(campo, campo === "rut" ? formatearRut(e.target.value) : e.target.value)}
                  placeholder={placeholder}
                  maxLength={campo === "rut" ? 10 : campo === "correo" ? 150 : 100}
                  className={inputClass}
                />
                {campo === "rut" && (
                  <p className="mt-1 text-xs text-[#77716A]">
                    Ingresa tu RUT sin puntos. Ejemplo: 12345678-9.
                  </p>
                )}
              </div>
            ))}

            <div>
              <label htmlFor="registro-password" className="mb-1 block text-sm font-medium">Contraseña</label>
              <div className="relative">
                <input
                  id="registro-password"
                  required
                  autoComplete="new-password"
                  minLength={8}
                  type={mostrar ? "text" : "password"}
                  value={form.password}
                  onChange={e => cambiar("password", e.target.value)}
                  placeholder="Mínimo 8 caracteres"
                  className={`${inputClass} pr-12`}
                />
                <button type="button" onClick={() => setMostrar(!mostrar)} className="absolute right-3 top-3 text-[#77716A]" aria-label="Mostrar u ocultar contraseña">
                  {mostrar ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="registro-confirmacion-password" className="mb-1 block text-sm font-medium">
                Reingresar contraseña
              </label>
              <div className="relative">
                <input
                  id="registro-confirmacion-password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  type={mostrarConfirmacion ? "text" : "password"}
                  value={confirmacionPassword}
                  onChange={e => setConfirmacionPassword(e.target.value)}
                  placeholder="Repite tu contraseña"
                  className={`${inputClass} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setMostrarConfirmacion(!mostrarConfirmacion)}
                  className="absolute right-3 top-3 text-[#77716A]"
                  aria-label="Mostrar u ocultar confirmación de contraseña"
                  aria-pressed={mostrarConfirmacion}
                >
                  {mostrarConfirmacion ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            {exito && (
              <p className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                <CheckCircle2 size={18} /> {exito}
              </p>
            )}

            <button
              type="submit"
              disabled={cargando}
              className="w-full rounded-lg bg-[#393632] py-3 font-semibold text-white transition hover:bg-[#766B5D] disabled:opacity-50"
            >
              {cargando ? "Creando cuenta..." : "Crear cuenta"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#77716A]">
            ¿Ya tienes una cuenta?{" "}
            <Link to="/login" className="font-semibold text-[#766B5D] hover:underline">
              Inicia sesión
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
