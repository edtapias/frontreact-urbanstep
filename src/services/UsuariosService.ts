/** Comunica la interfaz con las operaciones del backend mediante el Gateway. */
import { crearClienteApi } from "../lib/api";

const usuariosApi = crearClienteApi("/api/usuarios");

export interface RegistroUsuarioDTO {
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  correo: string;
  password: string;
  rut: string;
}

export interface LoginDTO {
  correo: string;
  password: string;
}

export interface ActualizarPerfilDTO {
  nombre: string;
  apellidoPaterno?: string;
  apellidoMaterno?: string;
  correo: string;
  rut: string;
  region?: string;
  comuna?: string;
  direccion?: string;
  referencias?: string;
}

export interface Usuario {
  id: number;
  rut: string;
  nombre: string;
  apellidoPaterno?: string;
  apellidoMaterno?: string;
  correo: string;
  rol: string;
  region?: string | null;
  comuna?: string | null;
  direccion?: string | null;
  referencias?: string | null;
}

const UsuariosService = {
  /** Valida y registra los datos enviados. */
  registrar: async (datos: RegistroUsuarioDTO): Promise<Usuario> => {
    const respuesta = await usuariosApi.post<Usuario>(
      "/registro",
      datos
    );
    return respuesta.data;
  },

  /** Comprueba las credenciales y devuelve o guarda la sesión recibida. */
  iniciarSesion: async (datos: LoginDTO): Promise<Usuario & { token: string }> => {
    const respuesta = await usuariosApi.post<Usuario & { token: string }>(
      "/login",
      datos
    );
    return respuesta.data;
  },

  /** Consulta el elemento correspondiente al identificador recibido. */
  obtener: async (id: number): Promise<Usuario> => {
    const respuesta = await usuariosApi.get<Usuario>(`/${id}`);
    return respuesta.data;
  },

  /** Guarda los cambios del elemento indicado. */
  actualizar: async (
    id: number,
    datos: ActualizarPerfilDTO
  ): Promise<Usuario> => {
    const respuesta = await usuariosApi.put<Usuario>(
      `/${id}`,
      datos
    );
    return respuesta.data;
  },
};

export default UsuariosService;
