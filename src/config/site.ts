/**
 * Configurazione globale del brand.
 * Cambia SITE.name qui per rinominare l'intera piattaforma.
 */
export const SITE = {
  name: "CampoHub",
  tagline: "Trova il campo perfetto. Gioca quando vuoi.",
  subtitle: "Tutti i campi della tua zona in un unico posto.",
  email: "ciao@campohub.it",
  phone: "+39 02 1234 5678",
  url: "https://campohub.it",
} as const;

/** Sport supportati. Oggi solo calcio è attivo: gli altri sono già predisposti. */
export const SPORTS = [
  { id: "calcio", label: "Calcio", icon: "⚽", active: true },
  { id: "padel", label: "Padel", icon: "🎾", active: false },
  { id: "tennis", label: "Tennis", icon: "🎾", active: false },
  { id: "beachvolley", label: "Beach Volley", icon: "🏐", active: false },
  { id: "basket", label: "Basket", icon: "🏀", active: false },
  { id: "pickleball", label: "Pickleball", icon: "🥒", active: false },
] as const;
