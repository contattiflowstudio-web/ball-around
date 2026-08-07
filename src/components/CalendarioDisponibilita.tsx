import { FASCE, GIORNI, getDisponibilita } from "@/data/campi";

const STYLES: Record<string, string> = {
  libero: "bg-success/15 text-success border-success/30 hover:bg-success/25",
  occupato: "bg-destructive/12 text-destructive border-destructive/30",
  attesa: "bg-warning/20 text-warning-foreground border-warning/40",
};

const LABEL: Record<string, string> = {
  libero: "Libero",
  occupato: "Occupato",
  attesa: "In attesa",
};

export function CalendarioDisponibilita({ slug }: { slug: string }) {
  const griglia = getDisponibilita(slug);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4 text-xs font-medium">
        {(["libero", "occupato", "attesa"] as const).map((s) => (
          <span key={s} className="flex items-center gap-2">
            <span className={`size-3 rounded-full border ${STYLES[s]}`} />
            {LABEL[s]}
          </span>
        ))}
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[560px]">
          <div className="grid grid-cols-[64px_repeat(7,1fr)] gap-1.5">
            <div />
            {GIORNI.map((g) => (
              <div
                key={g}
                className="pb-1 text-center text-xs font-bold uppercase tracking-wider text-muted-foreground"
              >
                {g}
              </div>
            ))}

            {FASCE.map((fascia, r) => (
              <FasciaRow key={fascia} fascia={fascia} stati={griglia[r]!} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function FasciaRow({ fascia, stati }: { fascia: string; stati: string[] }) {
  return (
    <>
      <div className="flex items-center text-xs font-semibold text-muted-foreground">{fascia}</div>
      {stati.map((stato, i) => (
        <button
          key={i}
          type="button"
          disabled={stato !== "libero"}
          title={LABEL[stato]}
          className={`h-9 rounded-lg border text-[11px] font-semibold transition-colors disabled:cursor-not-allowed ${STYLES[stato]}`}
        >
          {stato === "libero" ? "Libero" : stato === "occupato" ? "—" : "Attesa"}
        </button>
      ))}
    </>
  );
}
