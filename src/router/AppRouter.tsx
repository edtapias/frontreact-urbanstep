/** Define las páginas públicas y las rutas protegidas de clientes y administradores. */

import { BrowserRouter, Routes, Route } from "react-router";
import RutaProtegida from "../components/RutaProtegida";

import ClientLayout from "../client/layout/ClientLayout";
import HomePage from "../client/pages/home/HomePage";
import CatalogoPage from "../client/pages/catalogo/CatalogoPage";
import MisFavoritosPage from "../client/pages/favoritos/MisFavoritosPage";
import CarritoPage from "../client/pages/carrito/CarritoPage";
import PagoPage from "../client/pages/pagos/PagosPage";
import SoportePage from "../client/pages/soporte/SoportePage";
import NosotrosPage from "../client/pages/nosotros/NosotrosPage";

import AdminLayout from "../admin/layout/AdminLayout";
import AdminPage from "../admin/pages/AdminPage";
import InventarioPage from "../admin/pages/InventarioPage";
import ProductosPage from "../admin/pages/productos/ProductosPage";
import AdminPedidosPage from "../admin/pages/AdminPedidosPage";
import AdminResenasPage from "../admin/pages/AdminResenasPage";
import AdminEnviosPage from "../admin/pages/envios/AdminEnviosPage";
import ReportesPage from "../admin/pages/ReportesPage";
import UsuariosAdminPage from "../admin/pages/usuarios/UsuariosAdminPage";
import AdminSoportePage from "../admin/pages/soporte/AdminSoportePage";

import LoginPage from "../client/pages/usuarios/LoginPage";
import RegisterPage from "../client/pages/usuarios/RegisterPage";
import PerfilPage from "../client/pages/usuarios/PerfilPage";

/** Define las páginas públicas y las rutas protegidas de clientes y administradores. */
export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>

        {/* TIENDA CLIENTE */}
        <Route path="/" element={<ClientLayout />}>
          <Route index element={<HomePage />} />
          <Route path="catalogo" element={<CatalogoPage />} />
          <Route path="favoritos" element={<RutaProtegida><MisFavoritosPage /></RutaProtegida>} />
          <Route path="carrito" element={<RutaProtegida><CarritoPage /></RutaProtegida>} />
          <Route path="pago" element={<RutaProtegida><PagoPage /></RutaProtegida>} />
          <Route path="soporte" element={<SoportePage />} />
          <Route path="nosotros" element={<NosotrosPage />} />
        </Route>

        {/* USUARIOS */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registro" element={<RegisterPage />} />
        <Route path="/perfil" element={<RutaProtegida><PerfilPage /></RutaProtegida>} />

        {/* PANEL ADMINISTRADOR */}
        <Route path="/admin" element={<RutaProtegida administrador><AdminLayout /></RutaProtegida>}>
          <Route index element={<AdminPage />} />
          <Route path="productos" element={<ProductosPage />} />
          <Route path="inventario" element={<InventarioPage />} />
          <Route path="usuarios" element={<UsuariosAdminPage />} />
          <Route path="pedidos" element={<AdminPedidosPage />} />
          <Route path="envios" element={<AdminEnviosPage />} />
          <Route path="resenas" element={<AdminResenasPage />} />
          <Route path="reportes" element={<ReportesPage />} />
          <Route path="soporte" element={<AdminSoportePage />} />
        </Route>

      </Routes>
    </BrowserRouter>
  );
}
