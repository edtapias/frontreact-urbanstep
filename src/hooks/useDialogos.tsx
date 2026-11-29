import { createContext, useContext } from "react";

export interface Dialogos {
  avisar: (mensaje: string, titulo?: string) => Promise<void>;
  confirmar: (mensaje: string, titulo?: string) => Promise<boolean>;
}

export const DialogosContext = createContext<Dialogos | null>(null);

export function useDialogos(): Dialogos {
  const contexto = useContext(DialogosContext);
  if (!contexto) throw new Error("useDialogos debe usarse dentro de DialogosProvider");
  return contexto;
}
