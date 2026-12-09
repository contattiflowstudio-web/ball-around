export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      campi: {
        Row: {
          citta: string
          copertura: string
          created_at: string
          descrizione: string
          email: string
          foto: string[]
          id: string
          indirizzo: string
          lat: number
          lng: number
          nome: string
          orari: string
          owner_id: string | null
          prezzo_ora: number
          pubblicato: boolean
          regolamento: string[]
          servizi: string[]
          slug: string
          superficie: string
          telefono: string
          tipo: string
          whatsapp: string
        }
        ComputedFields: never
        Insert: {
          citta: string
          copertura?: string
          created_at?: string
          descrizione?: string
          email?: string
          foto?: string[]
          id?: string
          indirizzo?: string
          lat?: number
          lng?: number
          nome: string
          orari?: string
          owner_id?: string | null
          prezzo_ora?: number
          pubblicato?: boolean
          regolamento?: string[]
          servizi?: string[]
          slug: string
          superficie?: string
          telefono?: string
          tipo?: string
          whatsapp?: string
        }
        Update: {
          citta?: string
          copertura?: string
          created_at?: string
          descrizione?: string
          email?: string
          foto?: string[]
          id?: string
          indirizzo?: string
          lat?: number
          lng?: number
          nome?: string
          orari?: string
          owner_id?: string | null
          prezzo_ora?: number
          pubblicato?: boolean
          regolamento?: string[]
          servizi?: string[]
          slug?: string
          superficie?: string
          telefono?: string
          tipo?: string
          whatsapp?: string
        }
        Relationships: []
      }
      partite: {
        Row: {
          campo_id: string | null
          contatto: string
          created_at: string
          data: string
          id: string
          livello: string
          note: string
          ora: string
          organizzatore_id: string | null
          organizzatore_nome: string
          posti_totali: number
          ruolo_cercato: string
          titolo: string
          updated_at: string
          zona: string
        }
        ComputedFields: never
        Insert: {
          campo_id?: string | null
          contatto?: string
          created_at?: string
          data: string
          id?: string
          livello?: string
          note?: string
          ora: string
          organizzatore_id?: string | null
          organizzatore_nome?: string
          posti_totali?: number
          ruolo_cercato?: string
          titolo: string
          updated_at?: string
          zona?: string
        }
        Update: {
          campo_id?: string | null
          contatto?: string
          created_at?: string
          data?: string
          id?: string
          livello?: string
          note?: string
          ora?: string
          organizzatore_id?: string | null
          organizzatore_nome?: string
          posti_totali?: number
          ruolo_cercato?: string
          titolo?: string
          updated_at?: string
          zona?: string
        }
        Relationships: [
          {
            foreignKeyName: "partite_campo_id_fkey"
            columns: ["campo_id"]
            isOneToOne: false
            referencedRelation: "campi"
            referencedColumns: ["id"]
          },
        ]
      }
      partite_iscrizioni: {
        Row: {
          created_at: string
          id: string
          nome: string
          partita_id: string
          telefono: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          nome?: string
          partita_id: string
          telefono?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          nome?: string
          partita_id?: string
          telefono?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "partite_iscrizioni_partita_id_fkey"
            columns: ["partita_id"]
            isOneToOne: false
            referencedRelation: "partite"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partite_iscrizioni_partita_id_fkey"
            columns: ["partita_id"]
            isOneToOne: false
            referencedRelation: "partite_partecipanti_publici"
            referencedColumns: ["partita_id"]
          },
        ]
      }
      prenotazioni: {
        Row: {
          campo_id: string
          created_at: string
          data: string
          giocatori: number
          id: string
          nome_contatto: string
          note: string | null
          ora: string
          stato: string
          telefono_contatto: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          campo_id: string
          created_at?: string
          data: string
          giocatori?: number
          id?: string
          nome_contatto?: string
          note?: string | null
          ora: string
          stato?: string
          telefono_contatto?: string
          user_id?: string | null
        }
        Update: {
          campo_id?: string
          created_at?: string
          data?: string
          giocatori?: number
          id?: string
          nome_contatto?: string
          note?: string | null
          ora?: string
          stato?: string
          telefono_contatto?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "prenotazioni_campo_id_fkey"
            columns: ["campo_id"]
            isOneToOne: false
            referencedRelation: "campi"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          id: string
          nome: string
          telefono: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string
          id: string
          nome?: string
          telefono?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          nome?: string
          telefono?: string | null
        }
        Relationships: []
      }
      recensioni: {
        Row: {
          autore: string
          campo_id: string
          created_at: string
          id: string
          testo: string
          user_id: string | null
          voto: number
        }
        ComputedFields: never
        Insert: {
          autore?: string
          campo_id: string
          created_at?: string
          id?: string
          testo?: string
          user_id?: string | null
          voto?: number
        }
        Update: {
          autore?: string
          campo_id?: string
          created_at?: string
          id?: string
          testo?: string
          user_id?: string | null
          voto?: number
        }
        Relationships: [
          {
            foreignKeyName: "recensioni_campo_id_fkey"
            columns: ["campo_id"]
            isOneToOne: false
            referencedRelation: "campi"
            referencedColumns: ["id"]
          },
        ]
      }
      tornei: {
        Row: {
          campo_id: string | null
          created_at: string
          data_fine: string | null
          data_inizio: string
          descrizione: string
          formato: string
          id: string
          nome: string
          owner_id: string | null
          premi: string
          pubblicato: boolean
          quota: number
          regolamento: string
          squadre_max: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          campo_id?: string | null
          created_at?: string
          data_fine?: string | null
          data_inizio: string
          descrizione?: string
          formato?: string
          id?: string
          nome: string
          owner_id?: string | null
          premi?: string
          pubblicato?: boolean
          quota?: number
          regolamento?: string
          squadre_max?: number
          updated_at?: string
        }
        Update: {
          campo_id?: string | null
          created_at?: string
          data_fine?: string | null
          data_inizio?: string
          descrizione?: string
          formato?: string
          id?: string
          nome?: string
          owner_id?: string | null
          premi?: string
          pubblicato?: boolean
          quota?: number
          regolamento?: string
          squadre_max?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tornei_campo_id_fkey"
            columns: ["campo_id"]
            isOneToOne: false
            referencedRelation: "campi"
            referencedColumns: ["id"]
          },
        ]
      }
      tornei_iscrizioni: {
        Row: {
          created_at: string
          id: string
          nome_squadra: string
          referente: string
          stato: string
          telefono: string
          torneo_id: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          nome_squadra: string
          referente?: string
          stato?: string
          telefono?: string
          torneo_id: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          nome_squadra?: string
          referente?: string
          stato?: string
          telefono?: string
          torneo_id?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tornei_iscrizioni_torneo_id_fkey"
            columns: ["torneo_id"]
            isOneToOne: false
            referencedRelation: "tornei"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tornei_iscrizioni_torneo_id_fkey"
            columns: ["torneo_id"]
            isOneToOne: false
            referencedRelation: "tornei_squadre_pubbliche"
            referencedColumns: ["torneo_id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      partite_partecipanti_publici: {
        Row: {
          partecipanti: number | null
          partita_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      tornei_squadre_pubbliche: {
        Row: {
          nomi_squadre: string[] | null
          squadre_iscritte: number | null
          torneo_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      slot_occupati: {
        Args: { _slug: string }
        Returns: {
          data: string
          ora: string
          stato: string
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "gestore" | "utente"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "gestore", "utente"],
    },
  },
} as const
