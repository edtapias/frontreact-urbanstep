
import AppRouter from "./router/AppRouter";
import DialogosProvider from "./components/DialogosProvider";

function App() {
  return <DialogosProvider><AppRouter /></DialogosProvider>;
}

export default App;
