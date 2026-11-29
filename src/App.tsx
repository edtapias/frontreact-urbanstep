/** Conecta el proveedor de diálogos con las rutas de la aplicación. */

import AppRouter from "./router/AppRouter";
import DialogosProvider from "./components/DialogosProvider";

/** Conecta el proveedor de diálogos con las rutas de la aplicación. */
function App() {
  return <DialogosProvider><AppRouter /></DialogosProvider>;
}

export default App;
