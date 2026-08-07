import campo1 from "@/assets/campo-1.jpg";
import campo2 from "@/assets/campo-2.jpg";
import campo3 from "@/assets/campo-3.jpg";
import campo4 from "@/assets/campo-4.jpg";

export type TipoCampo = "Calcio a 5" | "Calcio a 7" | "Calcio a 8" | "Calcio a 11";
export type Superficie = "Sintetico" | "Erba naturale";
export type Copertura = "Coperto" | "Scoperto";

export type Servizio =
  | "Spogliatoi"
  | "Docce"
  | "Parcheggio"
  | "Bar"
  | "Illuminazione"
  | "Accessibilità";

export const SERVIZI: Servizio[] = [
  "Spogliatoi",
  "Docce",
  "Parcheggio",
  "Bar",
  "Illuminazione",
  "Accessibilità",
];

export const TIPI_CAMPO: TipoCampo[] = [
  "Calcio a 5",
  "Calcio a 7",
  "Calcio a 8",
  "Calcio a 11",
];

export type Recensione = {
  id: string;
  autore: string;
  voto: number;
  data: string;
  testo: string;
};

export type Campo = {
  id: string;
  slug: string;
  nome: string;
  sport: "calcio";
  citta: string;
  indirizzo: string;
  distanzaKm: number;
  prezzoOra: number;
  voto: number;
  numRecensioni: number;
  tipo: TipoCampo;
  superficie: Superficie;
  copertura: Copertura;
  servizi: Servizio[];
  disponibileOggi: boolean;
  disponibileDomani: boolean;
  prenotazioniMese: number;
  nuovo: boolean;
  telefono: string;
  whatsapp: string;
  email: string;
  descrizione: string;
  regolamento: string[];
  orari: string;
  lat: number;
  lng: number;
  foto: string[];
  recensioni: Recensione[];
};

const rec = (
  id: string,
  autore: string,
  voto: number,
  data: string,
  testo: string,
): Recensione => ({ id, autore, voto, data, testo });

export const CAMPI: Campo[] = [
  {
    id: "1",
    slug: "green-arena-milano",
    nome: "Green Arena Milano",
    sport: "calcio",
    citta: "Milano",
    indirizzo: "Via dei Platani 24, Milano",
    distanzaKm: 1.2,
    prezzoOra: 70,
    voto: 4.8,
    numRecensioni: 128,
    tipo: "Calcio a 5",
    superficie: "Sintetico",
    copertura: "Coperto",
    servizi: ["Spogliatoi", "Docce", "Parcheggio", "Bar", "Illuminazione"],
    disponibileOggi: true,
    disponibileDomani: true,
    prenotazioniMese: 214,
    nuovo: false,
    telefono: "+39 02 1111 2222",
    whatsapp: "393331112222",
    email: "info@greenarena.it",
    descrizione:
      "Struttura coperta di ultima generazione con manto sintetico di terza generazione, illuminazione LED e spogliatoi rinnovati nel 2024. Perfetta per partite serali e tornei aziendali.",
    regolamento: [
      "Obbligatorie scarpe da calcetto o turf, vietati i tacchetti in ferro",
      "Disdetta gratuita fino a 24 ore prima",
      "Massimo 14 persone per campo",
    ],
    orari: "Lun-Dom 08:00 - 24:00",
    lat: 45.478,
    lng: 9.174,
    foto: [campo1, campo2, campo4],
    recensioni: [
      rec("r1", "Marco T.", 5, "3 giorni fa", "Campo impeccabile e spogliatoi puliti. Torneremo."),
      rec("r2", "Luca B.", 4, "1 settimana fa", "Ottima illuminazione, parcheggio un po' piccolo."),
      rec("r3", "Simone R.", 5, "2 settimane fa", "Il miglior sintetico della zona, prezzo giusto."),
    ],
  },
  {
    id: "2",
    slug: "sport-center-navigli",
    nome: "Sport Center Navigli",
    sport: "calcio",
    citta: "Milano",
    indirizzo: "Alzaia Naviglio Grande 118, Milano",
    distanzaKm: 2.8,
    prezzoOra: 85,
    voto: 4.5,
    numRecensioni: 74,
    tipo: "Calcio a 7",
    superficie: "Sintetico",
    copertura: "Scoperto",
    servizi: ["Spogliatoi", "Docce", "Bar", "Illuminazione", "Parcheggio"],
    disponibileOggi: true,
    disponibileDomani: false,
    prenotazioniMese: 168,
    nuovo: false,
    telefono: "+39 02 3333 4444",
    whatsapp: "393334445555",
    email: "prenotazioni@sportcenternavigli.it",
    descrizione:
      "Due campi a 7 all'aperto affacciati sul Naviglio, con torri faro professionali e bar interno per il terzo tempo.",
    regolamento: [
      "Arrivare 15 minuti prima dell'orario prenotato",
      "Disdetta gratuita fino a 12 ore prima",
      "Vietato fumare nell'area di gioco",
    ],
    orari: "Lun-Dom 09:00 - 23:30",
    lat: 45.451,
    lng: 9.163,
    foto: [campo2, campo4, campo1],
    recensioni: [
      rec("r4", "Andrea P.", 5, "5 giorni fa", "Posto bellissimo, si gioca sul Naviglio."),
      rec("r5", "Davide C.", 4, "3 settimane fa", "Bar ottimo, campo un po' bagnato dopo la pioggia."),
    ],
  },
  {
    id: "3",
    slug: "stadio-comunale-sesto",
    nome: "Stadio Comunale Sesto",
    sport: "calcio",
    citta: "Sesto San Giovanni",
    indirizzo: "Via dello Sport 3, Sesto San Giovanni",
    distanzaKm: 6.4,
    prezzoOra: 120,
    voto: 4.7,
    numRecensioni: 51,
    tipo: "Calcio a 11",
    superficie: "Erba naturale",
    copertura: "Scoperto",
    servizi: ["Spogliatoi", "Docce", "Parcheggio", "Illuminazione", "Accessibilità"],
    disponibileOggi: false,
    disponibileDomani: true,
    prenotazioniMese: 62,
    nuovo: false,
    telefono: "+39 02 5555 6666",
    whatsapp: "393335556666",
    email: "campo@comunalesesto.it",
    descrizione:
      "Campo regolamentare in erba naturale con tribuna da 500 posti. Ideale per campionati amatoriali e finali di torneo.",
    regolamento: [
      "Solo tacchetti da erba naturale",
      "Prenotazione minima 90 minuti",
      "Disdetta gratuita fino a 48 ore prima",
    ],
    orari: "Lun-Sab 10:00 - 22:00",
    lat: 45.533,
    lng: 9.226,
    foto: [campo3, campo4, campo2],
    recensioni: [
      rec("r6", "Federico M.", 5, "1 settimana fa", "Erba curatissima, sembra di giocare in Serie A."),
      rec("r7", "Gianni L.", 4, "1 mese fa", "Prezzo alto ma ne vale la pena per le finali."),
    ],
  },
  {
    id: "4",
    slug: "padiglione-nord-arena",
    nome: "Padiglione Nord Arena",
    sport: "calcio",
    citta: "Monza",
    indirizzo: "Viale Industria 45, Monza",
    distanzaKm: 12.1,
    prezzoOra: 60,
    voto: 4.3,
    numRecensioni: 22,
    tipo: "Calcio a 5",
    superficie: "Sintetico",
    copertura: "Coperto",
    servizi: ["Spogliatoi", "Parcheggio", "Illuminazione"],
    disponibileOggi: true,
    disponibileDomani: true,
    prenotazioniMese: 40,
    nuovo: true,
    telefono: "+39 039 777 888",
    whatsapp: "393337778888",
    email: "info@padiglionenord.it",
    descrizione:
      "Nuovissimo palazzetto aperto nel 2026 con due campi coperti, riscaldamento invernale e prezzi accessibili.",
    regolamento: [
      "Scarpe pulite obbligatorie",
      "Disdetta gratuita fino a 24 ore prima",
      "Vietato l'ingresso agli animali",
    ],
    orari: "Lun-Dom 08:00 - 23:00",
    lat: 45.585,
    lng: 9.273,
    foto: [campo1, campo4, campo3],
    recensioni: [
      rec("r8", "Paolo V.", 4, "4 giorni fa", "Tutto nuovo, prezzi onesti. Consigliato."),
    ],
  },
  {
    id: "5",
    slug: "city-football-bicocca",
    nome: "City Football Bicocca",
    sport: "calcio",
    citta: "Milano",
    indirizzo: "Via Chiese 70, Milano",
    distanzaKm: 4.1,
    prezzoOra: 78,
    voto: 4.6,
    numRecensioni: 96,
    tipo: "Calcio a 8",
    superficie: "Sintetico",
    copertura: "Scoperto",
    servizi: ["Spogliatoi", "Docce", "Bar", "Illuminazione", "Accessibilità"],
    disponibileOggi: false,
    disponibileDomani: true,
    prenotazioniMese: 131,
    nuovo: false,
    telefono: "+39 02 9999 0000",
    whatsapp: "393339990000",
    email: "hello@cityfootball.it",
    descrizione:
      "Impianto urbano su tetto con vista skyline, campo a 8 in sintetico ibrido e area lounge per il post partita.",
    regolamento: [
      "Accesso consentito 20 minuti prima",
      "Disdetta gratuita fino a 24 ore prima",
      "Rispettare gli orari di silenzio dopo le 22:30",
    ],
    orari: "Lun-Dom 09:00 - 23:00",
    lat: 45.516,
    lng: 9.212,
    foto: [campo4, campo2, campo1],
    recensioni: [
      rec("r9", "Nicolò S.", 5, "2 giorni fa", "Vista pazzesca, campo veloce."),
      rec("r10", "Emanuele D.", 4, "10 giorni fa", "Bene tutto, docce un po' affollate."),
    ],
  },
  {
    id: "6",
    slug: "campo-dei-pini-rho",
    nome: "Campo dei Pini Rho",
    sport: "calcio",
    citta: "Rho",
    indirizzo: "Via dei Pini 8, Rho",
    distanzaKm: 15.3,
    prezzoOra: 55,
    voto: 4.1,
    numRecensioni: 34,
    tipo: "Calcio a 7",
    superficie: "Erba naturale",
    copertura: "Scoperto",
    servizi: ["Spogliatoi", "Parcheggio", "Bar"],
    disponibileOggi: true,
    disponibileDomani: true,
    prenotazioniMese: 57,
    nuovo: true,
    telefono: "+39 02 4444 1111",
    whatsapp: "393334441111",
    email: "info@campodeipini.it",
    descrizione:
      "Campo immerso nel verde con pineta e area picnic, perfetto per partite tra amici nel weekend.",
    regolamento: [
      "Nessun tacchetto in ferro",
      "Disdetta gratuita fino a 24 ore prima",
      "Area barbecue su prenotazione",
    ],
    orari: "Lun-Dom 09:00 - 22:00",
    lat: 45.53,
    lng: 9.041,
    foto: [campo3, campo2, campo4],
    recensioni: [
      rec("r11", "Stefano G.", 4, "1 settimana fa", "Bel contesto, spogliatoi essenziali."),
    ],
  },
];

export const getCampoBySlug = (slug: string) => CAMPI.find((c) => c.slug === slug);

export const CITTA = Array.from(new Set(CAMPI.map((c) => c.citta))).sort();

/* ---------- Community: partite aperte ---------- */

export type Livello = "Principiante" | "Intermedio" | "Avanzato";

export type PostCommunity = {
  id: string;
  titolo: string;
  ruoloCercato: "Portiere" | "Difensore" | "Centrocampista" | "Attaccante" | "Chiunque";
  livello: Livello;
  campoSlug: string;
  data: string;
  ora: string;
  postiRimasti: number;
  organizzatore: string;
  zona: string;
};

export const POSTS: PostCommunity[] = [
  {
    id: "p1",
    titolo: "Mancano 2 giocatori per calcetto serale",
    ruoloCercato: "Chiunque",
    livello: "Intermedio",
    campoSlug: "green-arena-milano",
    data: "Ven 14 ago",
    ora: "21:00",
    postiRimasti: 2,
    organizzatore: "Marco T.",
    zona: "Milano Nord",
  },
  {
    id: "p2",
    titolo: "Cerco portiere per partita a 7",
    ruoloCercato: "Portiere",
    livello: "Avanzato",
    campoSlug: "sport-center-navigli",
    data: "Sab 15 ago",
    ora: "18:30",
    postiRimasti: 1,
    organizzatore: "Luca B.",
    zona: "Navigli",
  },
  {
    id: "p3",
    titolo: "Cerco squadra per campionato amatoriale",
    ruoloCercato: "Centrocampista",
    livello: "Intermedio",
    campoSlug: "city-football-bicocca",
    data: "Dom 16 ago",
    ora: "10:00",
    postiRimasti: 3,
    organizzatore: "Nicolò S.",
    zona: "Bicocca",
  },
  {
    id: "p4",
    titolo: "Partita aperta domenica mattina, tutti i livelli",
    ruoloCercato: "Chiunque",
    livello: "Principiante",
    campoSlug: "campo-dei-pini-rho",
    data: "Dom 16 ago",
    ora: "09:30",
    postiRimasti: 5,
    organizzatore: "Stefano G.",
    zona: "Rho",
  },
];

/* ---------- Tornei ed eventi ---------- */

export type Torneo = {
  id: string;
  slug: string;
  nome: string;
  campoSlug: string;
  date: string;
  quota: number;
  squadre: number;
  squadreMax: number;
  premi: string;
  formato: TipoCampo;
};

export const TORNEI: Torneo[] = [
  {
    id: "t1",
    slug: "summer-cup-milano",
    nome: "Summer Cup Milano",
    campoSlug: "green-arena-milano",
    date: "22 - 30 agosto 2026",
    quota: 180,
    squadre: 12,
    squadreMax: 16,
    premi: "Coppa + 1.000€ di montepremi",
    formato: "Calcio a 5",
  },
  {
    id: "t2",
    slug: "navigli-night-league",
    nome: "Navigli Night League",
    campoSlug: "sport-center-navigli",
    date: "5 settembre - 20 ottobre 2026",
    quota: 240,
    squadre: 8,
    squadreMax: 10,
    premi: "Kit gara per la squadra vincitrice",
    formato: "Calcio a 7",
  },
  {
    id: "t3",
    slug: "monza-winter-trophy",
    nome: "Monza Winter Trophy",
    campoSlug: "padiglione-nord-arena",
    date: "10 - 24 novembre 2026",
    quota: 150,
    squadre: 5,
    squadreMax: 12,
    premi: "Trofeo + abbonamento campo 10 ore",
    formato: "Calcio a 5",
  },
];

export type Evento = {
  id: string;
  nome: string;
  tipo: "Open Day" | "Allenamento" | "Clinic" | "Evento speciale";
  campoSlug: string;
  data: string;
  ora: string;
  descrizione: string;
};

export const EVENTI: Evento[] = [
  {
    id: "e1",
    nome: "Open Day Green Arena",
    tipo: "Open Day",
    campoSlug: "green-arena-milano",
    data: "Sab 22 ago",
    ora: "10:00 - 18:00",
    descrizione: "Campi gratuiti per tutta la giornata e prova gratuita dei corsi.",
  },
  {
    id: "e2",
    nome: "Clinic portieri con coach federale",
    tipo: "Clinic",
    campoSlug: "city-football-bicocca",
    data: "Dom 23 ago",
    ora: "09:30 - 12:30",
    descrizione: "Tre ore di lavoro specifico tra i pali, posti limitati a 12 partecipanti.",
  },
  {
    id: "e3",
    nome: "Allenamento aperto pre-campionato",
    tipo: "Allenamento",
    campoSlug: "sport-center-navigli",
    data: "Mer 26 ago",
    ora: "20:00",
    descrizione: "Sessione tecnico-atletica aperta a tutte le squadre amatoriali.",
  },
  {
    id: "e4",
    nome: "Notte del Calcetto",
    tipo: "Evento speciale",
    campoSlug: "padiglione-nord-arena",
    data: "Ven 28 ago",
    ora: "21:00 - 02:00",
    descrizione: "Tornei lampo, dj set e street food fino a notte fonda.",
  },
];

/* ---------- Calendario disponibilità ---------- */

export type StatoSlot = "libero" | "occupato" | "attesa";

export const GIORNI = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"];
export const FASCE = [
  "17:00",
  "18:00",
  "19:00",
  "20:00",
  "21:00",
  "22:00",
];

/** Disponibilità deterministica generata dallo slug (placeholder per il backend). */
export function getDisponibilita(slug: string): StatoSlot[][] {
  const seed = slug.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return FASCE.map((_, r) =>
    GIORNI.map((__, c) => {
      const v = (seed + r * 7 + c * 13) % 10;
      if (v < 5) return "libero" as const;
      if (v < 8) return "occupato" as const;
      return "attesa" as const;
    }),
  );
}
