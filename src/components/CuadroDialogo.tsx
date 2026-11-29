/** Presenta contenido accesible dentro del Alert Dialog compartido. */
import type { ReactNode } from "react";
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogTitle } from "./ui/alert-dialog";

/** Los formularios y paneles emergentes comparten el Alert Dialog de shadcn. */
export default function CuadroDialogo({
  titulo, descripcion, abierto, alCambiar, amplio = false, children,
}: {
  titulo: string;
  descripcion: string;
  abierto: boolean;
  alCambiar: (abierto: boolean) => void;
  amplio?: boolean;
  children: ReactNode;
}) {
  return (
    <AlertDialog open={abierto} onOpenChange={alCambiar}>
      <AlertDialogContent className={`block max-h-[85vh] overflow-y-auto rounded-2xl p-6 shadow-2xl ${
        amplio ? "data-[size=default]:max-w-2xl data-[size=default]:sm:max-w-2xl"
          : "data-[size=default]:max-w-md data-[size=default]:sm:max-w-md"
      }`}>
        <AlertDialogTitle className="sr-only">{titulo}</AlertDialogTitle>
        <AlertDialogDescription className="sr-only">{descripcion}</AlertDialogDescription>
        {children}
      </AlertDialogContent>
    </AlertDialog>
  );
}
