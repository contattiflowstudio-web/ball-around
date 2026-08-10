import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { ORARI_COMPLETI } from "@/lib/prenotazioni";

export type PrenotazioneModificabile = {
  id: string;
  data: string;
  ora: string;
  giocatori: number;
  stato: string;
  note?: string | null;
  nome_contatto?: string;
  telefono_contatto?: string;
};

export function ModificaPrenotazione({
  prenotazione,
  open,
  onOpenChange,
  invalidateKeys,
}: {
  prenotazione: PrenotazioneModificabile | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  invalidateKeys: string[];
}) {
  const qc = useQueryClient();
  const [data, setData] = useState("");
  const [ora, setOra] = useState("");
  const [stato, setStato] = useState("in_attesa");
  const [giocatori, setGiocatori] = useState(10);
  const [caricato, setCaricato] = useState<string | null>(null);

  if (prenotazione && caricato !== prenotazione.id) {
    setCaricato(prenotazione.id);
    setData(prenotazione.data);
    setOra(prenotazione.ora);
    setStato(prenotazione.stato);
    setGiocatori(prenotazione.giocatori);
  }

  const salva = useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from("prenotazioni")
        .update({ data, ora, stato, giocatori })
        .eq("id", prenotazione!.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Prenotazione aggiornata");
      for (const k of invalidateKeys) void qc.invalidateQueries({ queryKey: [k] });
      onOpenChange(false);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Modifica prenotazione</DialogTitle>
          <DialogDescription>
            Cambia data, orario o stato: l'aggiornamento è immediato per il giocatore, il gestore e il
            calendario pubblico del campo.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="mod-data">Data</Label>
            <Input id="mod-data" type="date" value={data} onChange={(e) => setData(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Orario</Label>
            <Select value={ora} onValueChange={setOra}>
              <SelectTrigger>
                <SelectValue placeholder="Seleziona" />
              </SelectTrigger>
              <SelectContent>
                {ORARI_COMPLETI.map((o) => (
                  <SelectItem key={o} value={o}>
                    {o}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="mod-gioc">Giocatori</Label>
            <Input
              id="mod-gioc"
              type="number"
              min={2}
              value={giocatori}
              onChange={(e) => setGiocatori(Number(e.target.value))}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Stato</Label>
            <Select value={stato} onValueChange={setStato}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="in_attesa">In attesa</SelectItem>
                <SelectItem value="confermata">Confermata</SelectItem>
                <SelectItem value="rifiutata">Rifiutata</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="hero" className="w-full" disabled={salva.isPending} onClick={() => salva.mutate()}>
            Salva modifiche
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
