import campo1 from "@/assets/campo-1.jpg";
import campo2 from "@/assets/campo-2.jpg";
import campo3 from "@/assets/campo-3.jpg";
import campo4 from "@/assets/campo-4.jpg";

const MAPPA: Record<string, string> = {
  "campo-1": campo1,
  "campo-2": campo2,
  "campo-3": campo3,
  "campo-4": campo4,
};

export const FOTO_KEYS = ["campo-1", "campo-2", "campo-3", "campo-4"];

/** Converte una chiave foto salvata nel database nell'immagine da mostrare. */
export const fotoSrc = (key: string | undefined): string => {
  if (!key) return campo1;
  if (key.startsWith("http") || key.startsWith("/")) return key;
  return MAPPA[key] ?? campo1;
};

export const fotoList = (keys: string[] | null | undefined): string[] =>
  (keys && keys.length > 0 ? keys : ["campo-1"]).map(fotoSrc);
