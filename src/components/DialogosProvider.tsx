import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { DialogosContext } from "../hooks/useDialogos";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "./ui/alert-dialog";

interface Solicitud {
  mensaje: string;
  titulo: string;
  confirmacion: boolean;
  resolver: (aceptado: boolean) => void;
}

/** Cola de avisos/confirmaciones: no se sobrescriben si llegan varios a la vez. */
export default function DialogosProvider({ children }: { children: ReactNode }) {
  const cola = useRef<Solicitud[]>([]);
  const activo = useRef<Solicitud | null>(null);
  const [dialogo, setDialogo] = useState<Solicitud | null>(null);

  const solicitar = useCallback((mensaje: string, titulo: string, confirmacion: boolean) =>
    new Promise<boolean>((resolver) => {
      const solicitud = { mensaje, titulo, confirmacion, resolver };
      if (activo.current) {
        cola.current.push(solicitud);
      } else {
        activo.current = solicitud;
        setDialogo(solicitud);
      }
    }), []);

  const cerrar = useCallback((aceptado: boolean, esperado: Solicitud | null) => {
    const anterior = activo.current;
    if (!anterior || anterior !== esperado) return;
    const siguiente = cola.current.shift() ?? null;
    activo.current = siguiente;
    setDialogo(siguiente);
    anterior.resolver(aceptado);
  }, []);

  useEffect(() => () => {
    activo.current?.resolver(false);
    cola.current.forEach((solicitud) => solicitud.resolver(false));
    activo.current = null;
    cola.current = [];
  }, []);

  const valor = useMemo(() => ({
    avisar: async (mensaje: string, titulo = "Aviso") => { await solicitar(mensaje, titulo, false); },
    confirmar: (mensaje: string, titulo = "Confirmar acción") => solicitar(mensaje, titulo, true),
  }), [solicitar]);

  return (
    <DialogosContext.Provider value={valor}>
      {children}
      <AlertDialog open={dialogo !== null} onOpenChange={(abierto) => { if (!abierto) cerrar(false, dialogo); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{dialogo?.titulo}</AlertDialogTitle>
            <AlertDialogDescription className="whitespace-pre-wrap break-words">
              {dialogo?.mensaje}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            {dialogo?.confirmacion && <AlertDialogCancel>Cancelar</AlertDialogCancel>}
            <AlertDialogAction onClick={() => cerrar(true, dialogo)}>
              {dialogo?.confirmacion ? "Confirmar" : "Entendido"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DialogosContext.Provider>
  );
}
