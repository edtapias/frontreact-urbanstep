/** Comparte el cliente HTTP de usuarios y los tipos utilizados por la interfaz. */

import { crearClienteApi } from "../../lib/api";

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
  nombre?: string;
  apellidoPaterno?: string;
  apellidoMaterno?: string;
  correo?: string;
  password?: string;
}

export default usuariosApi;
