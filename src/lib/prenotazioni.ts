export const STATO_LABEL: Record<string, string> = {
  in_attesa: "In attesa",
  confermata: "Confermata",
  rifiutata: "Rifiutata",
};

export const statoVariant = (stato: string): "default" | "secondary" | "destructive" =>
  stato === "confermata" ? "default" : stato === "rifiutata" ? "destructive" : "secondary";

export const GIORNI_BREVI = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"];

export const FASCE_ORARIE = ["17:00", "18:00", "19:00", "20:00", "21:00", "22:00"];

/** Tutte le fasce prenotabili di una giornata (08:00 - 23:00). */
export const ORARI_COMPLETI = Array.from(
  { length: 16 },
  (_, i) => `${String(8 + i).padStart(2, "0")}:00`,
);

/** I prossimi 7 giorni a partire da oggi, in formato ISO (YYYY-MM-DD). */
export function prossimiGiorni(n = 7, from = new Date()): { iso: string; label: string }[] {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(from);
    d.setDate(d.getDate() + i);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    return {
      iso,
      label: `${GIORNI_BREVI[(d.getDay() + 6) % 7]} ${d.getDate()}`,
    };
  });
}
