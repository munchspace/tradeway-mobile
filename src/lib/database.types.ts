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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      accounts: {
        Row: {
          created_at: string
          currency: string
          details: NonNullable<Json>
          id: string
          network: string | null
          purpose: string
          status: string
          type: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency: string
          details?: NonNullable<Json>
          id?: string
          network?: string | null
          purpose?: string
          status?: string
          type?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          currency?: string
          details?: NonNullable<Json>
          id?: string
          network?: string | null
          purpose?: string
          status?: string
          type?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "accounts_currency_fkey"
            columns: ["currency"]
            isOneToOne: false
            referencedRelation: "fx_rates"
            referencedColumns: ["currency"]
          },
        ]
      }
      beneficiaries: {
        Row: {
          country: string | null
          created_at: string
          currency: string
          details: NonNullable<Json>
          id: string
          kind: string
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          country?: string | null
          created_at?: string
          currency: string
          details?: NonNullable<Json>
          id?: string
          kind: string
          name: string
          user_id: string
        }
        Update: {
          country?: string | null
          created_at?: string
          currency?: string
          details?: NonNullable<Json>
          id?: string
          kind?: string
          name?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "beneficiaries_currency_fkey"
            columns: ["currency"]
            isOneToOne: false
            referencedRelation: "fx_rates"
            referencedColumns: ["currency"]
          },
        ]
      }
      card_transactions: {
        Row: {
          amount: number
          card_id: string
          category: string
          created_at: string
          currency: string
          decline_reason: string | null
          id: string
          journal_id: string | null
          merchant: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          card_id: string
          category: string
          created_at?: string
          currency: string
          decline_reason?: string | null
          id?: string
          journal_id?: string | null
          merchant: string
          status: string
          user_id: string
        }
        Update: {
          amount?: number
          card_id?: string
          category?: string
          created_at?: string
          currency?: string
          decline_reason?: string | null
          id?: string
          journal_id?: string | null
          merchant?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "card_transactions_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "card_transactions_journal_id_fkey"
            columns: ["journal_id"]
            isOneToOne: false
            referencedRelation: "journals"
            referencedColumns: ["id"]
          },
        ]
      }
      cards: {
        Row: {
          account_id: string
          blocked_categories: string[]
          created_at: string
          currency: string
          cvv: string
          daily_limit: number
          exp_month: number
          exp_year: number
          holder_name: string
          id: string
          kind: string
          last4: string
          pan: string
          shipping_address: Json | null
          shipping_history: NonNullable<Json>
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          blocked_categories?: string[]
          created_at?: string
          currency: string
          cvv: string
          daily_limit?: number
          exp_month: number
          exp_year: number
          holder_name: string
          id?: string
          kind: string
          last4: string
          pan: string
          shipping_address?: Json | null
          shipping_history?: NonNullable<Json>
          status?: string
          user_id: string
        }
        Update: {
          account_id?: string
          blocked_categories?: string[]
          created_at?: string
          currency?: string
          cvv?: string
          daily_limit?: number
          exp_month?: number
          exp_year?: number
          holder_name?: string
          id?: string
          kind?: string
          last4?: string
          pan?: string
          shipping_address?: Json | null
          shipping_history?: NonNullable<Json>
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cards_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "account_balances"
            referencedColumns: ["account_id"]
          },
          {
            foreignKeyName: "cards_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      fx_quotes: {
        Row: {
          created_at: string
          expires_at: string
          fee: number
          from_account_id: string
          from_amount: number
          from_currency: string
          id: string
          mid_rate: number
          rate: number
          spread_bps: number
          to_account_id: string
          to_amount: number
          to_currency: string
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          fee: number
          from_account_id: string
          from_amount: number
          from_currency: string
          id?: string
          mid_rate: number
          rate: number
          spread_bps: number
          to_account_id: string
          to_amount: number
          to_currency: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          fee?: number
          from_account_id?: string
          from_amount?: number
          from_currency?: string
          id?: string
          mid_rate?: number
          rate?: number
          spread_bps?: number
          to_account_id?: string
          to_amount?: number
          to_currency?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      fx_rate_sources: {
        Row: {
          as_of: string | null
          currency: string
          fetched_at: string
          id: string
          mid_vs_usd: number
          source: string
        }
        ComputedFields: never
        Insert: {
          as_of?: string | null
          currency: string
          fetched_at?: string
          id?: string
          mid_vs_usd: number
          source: string
        }
        Update: {
          as_of?: string | null
          currency?: string
          fetched_at?: string
          id?: string
          mid_vs_usd?: number
          source?: string
        }
        Relationships: []
      }
      fx_rates: {
        Row: {
          currency: string
          decimals: number
          desk_locked: boolean
          mid_vs_usd: number
          name: string
          quotes_paused: boolean
          spread_bps: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          currency: string
          decimals?: number
          desk_locked?: boolean
          mid_vs_usd: number
          name: string
          quotes_paused?: boolean
          spread_bps?: number
          updated_at?: string
        }
        Update: {
          currency?: string
          decimals?: number
          desk_locked?: boolean
          mid_vs_usd?: number
          name?: string
          quotes_paused?: boolean
          spread_bps?: number
          updated_at?: string
        }
        Relationships: []
      }
      journals: {
        Row: {
          created_at: string
          description: string | null
          id: string
          metadata: NonNullable<Json>
          reference: string
          status: string
          type: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          metadata?: NonNullable<Json>
          reference?: string
          status?: string
          type: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          metadata?: NonNullable<Json>
          reference?: string
          status?: string
          type?: string
          user_id?: string | null
        }
        Relationships: []
      }
      kyc_submissions: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          document_paths: string[]
          id: string
          reviewed_at: string | null
          reviewer_note: string | null
          status: string
          tier: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          document_paths?: string[]
          id?: string
          reviewed_at?: string | null
          reviewer_note?: string | null
          status?: string
          tier: number
          user_id: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          document_paths?: string[]
          id?: string
          reviewed_at?: string | null
          reviewer_note?: string | null
          status?: string
          tier?: number
          user_id?: string
        }
        Relationships: []
      }
      ledger_entries: {
        Row: {
          account_id: string
          amount: number
          created_at: string
          currency: string
          direction: string
          id: string
          journal_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          amount: number
          created_at?: string
          currency: string
          direction: string
          id?: string
          journal_id: string
        }
        Update: {
          account_id?: string
          amount?: number
          created_at?: string
          currency?: string
          direction?: string
          id?: string
          journal_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ledger_entries_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "account_balances"
            referencedColumns: ["account_id"]
          },
          {
            foreignKeyName: "ledger_entries_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ledger_entries_journal_id_fkey"
            columns: ["journal_id"]
            isOneToOne: false
            referencedRelation: "journals"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          read: boolean
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          read?: boolean
          title: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          read?: boolean
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      payouts: {
        Row: {
          beneficiary_id: string
          charges: string | null
          created_at: string
          dest_amount: number
          dest_currency: string
          failure_reason: string | null
          fee: number
          history: NonNullable<Json>
          id: string
          invoice_path: string | null
          journal_id: string | null
          mid_rate: number | null
          purpose: string | null
          rate: number
          reference: string
          source_account_id: string
          source_amount: number
          source_currency: string
          spread_bps: number | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          beneficiary_id: string
          charges?: string | null
          created_at?: string
          dest_amount: number
          dest_currency: string
          failure_reason?: string | null
          fee: number
          history?: NonNullable<Json>
          id?: string
          invoice_path?: string | null
          journal_id?: string | null
          mid_rate?: number | null
          purpose?: string | null
          rate: number
          reference?: string
          source_account_id: string
          source_amount: number
          source_currency: string
          spread_bps?: number | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          beneficiary_id?: string
          charges?: string | null
          created_at?: string
          dest_amount?: number
          dest_currency?: string
          failure_reason?: string | null
          fee?: number
          history?: NonNullable<Json>
          id?: string
          invoice_path?: string | null
          journal_id?: string | null
          mid_rate?: number | null
          purpose?: string | null
          rate?: number
          reference?: string
          source_account_id?: string
          source_amount?: number
          source_currency?: string
          spread_bps?: number | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payouts_beneficiary_id_fkey"
            columns: ["beneficiary_id"]
            isOneToOne: false
            referencedRelation: "beneficiaries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payouts_journal_id_fkey"
            columns: ["journal_id"]
            isOneToOne: false
            referencedRelation: "journals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payouts_source_account_id_fkey"
            columns: ["source_account_id"]
            isOneToOne: false
            referencedRelation: "account_balances"
            referencedColumns: ["account_id"]
          },
          {
            foreignKeyName: "payouts_source_account_id_fkey"
            columns: ["source_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          account_type: string
          country: string | null
          created_at: string
          display_currency: string
          email: string | null
          full_name: string | null
          id: string
          kyc_tier: number
          notifications: NonNullable<Json>
          onboarded: boolean
          phone: string | null
          two_fa: boolean
          watched_pairs: string[]
        }
        ComputedFields: never
        Insert: {
          account_type?: string
          country?: string | null
          created_at?: string
          display_currency?: string
          email?: string | null
          full_name?: string | null
          id: string
          kyc_tier?: number
          notifications?: NonNullable<Json>
          onboarded?: boolean
          phone?: string | null
          two_fa?: boolean
          watched_pairs?: string[]
        }
        Update: {
          account_type?: string
          country?: string | null
          created_at?: string
          display_currency?: string
          email?: string | null
          full_name?: string | null
          id?: string
          kyc_tier?: number
          notifications?: NonNullable<Json>
          onboarded?: boolean
          phone?: string | null
          two_fa?: boolean
          watched_pairs?: string[]
        }
        Relationships: []
      }
      treasury_floats: {
        Row: {
          asset: string
          balance: number
          corridor: string
          id: string
          minimum: number
          target: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          asset: string
          balance?: number
          corridor: string
          id?: string
          minimum?: number
          target?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          asset?: string
          balance?: number
          corridor?: string
          id?: string
          minimum?: number
          target?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      treasury_trades: {
        Row: {
          amount: number
          asset: string
          corridor: string
          counterparty: string | null
          created_at: string
          created_by: string | null
          id: string
          note: string | null
          price: number
          side: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          asset: string
          corridor: string
          counterparty?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string | null
          price: number
          side: string
        }
        Update: {
          amount?: number
          asset?: string
          corridor?: string
          counterparty?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string | null
          price?: number
          side?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      account_balances: {
        Row: {
          account_id: string | null
          balance: number | null
          currency: string | null
          network: string | null
          purpose: string | null
          type: string | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "accounts_currency_fkey"
            columns: ["currency"]
            isOneToOne: false
            referencedRelation: "fx_rates"
            referencedColumns: ["currency"]
          },
        ]
      }
    }
    Functions: {
      _assert_balanced: { Args: { _journal: string }; Returns: undefined }
      _assert_quotable: { Args: { _a: string; _b: string }; Returns: undefined }
      _balance: { Args: { _account: string }; Returns: number }
      _check_limit: {
        Args: { _amount: number; _currency: string; _user: string }
        Returns: undefined
      }
      _house: {
        Args: { _currency: string; _network?: string; _purpose: string }
        Returns: string
      }
      _notify: {
        Args: { _body: string; _title: string; _user: string }
        Returns: undefined
      }
      _own_account: {
        Args: { _account: string }
        Returns: {
          created_at: string
          currency: string
          details: NonNullable<Json>
          id: string
          network: string | null
          purpose: string
          status: string
          type: string
          user_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "accounts"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      _post: {
        Args: {
          _account: string
          _amount: number
          _currency: string
          _dir: string
          _journal: string
        }
        Returns: undefined
      }
      _rand_digits: { Args: { n: number }; Returns: string }
      _set_payout_status: {
        Args: { _payout: string; _reason?: string; _status: string }
        Returns: undefined
      }
      _to_usd: { Args: { _amount: number; _currency: string }; Returns: number }
      admin_ledger_check: {
        Args: Record<PropertyKey, never>
        Returns: {
          credits: number
          currency: string
          debits: number
          entries: number
        }[]
      }
      admin_review_kyc: {
        Args: { _approve: boolean; _id: string; _note?: string }
        Returns: undefined
      }
      admin_set_payout_status: {
        Args: { _id: string; _reason?: string; _status: string }
        Returns: undefined
      }
      admin_update_rate: {
        Args: {
          _currency: string
          _desk_locked?: boolean
          _mid: number
          _quotes_paused?: boolean
          _spread: number
        }
        Returns: undefined
      }
      card_spend: {
        Args: {
          _amount: number
          _card_id: string
          _category: string
          _merchant: string
        }
        Returns: {
          amount: number
          card_id: string
          category: string
          created_at: string
          currency: string
          decline_reason: string | null
          id: string
          journal_id: string | null
          merchant: string
          status: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "card_transactions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_card: {
        Args: { _account_id: string; _kind: string; _shipping?: Json }
        Returns: string
      }
      create_deposit: {
        Args: { _account_id: string; _amount: number; _method?: string }
        Returns: string
      }
      create_fx_quote: {
        Args: {
          _amount: number
          _from_account: string
          _side?: string
          _to_account: string
        }
        Returns: {
          created_at: string
          expires_at: string
          fee: number
          from_account_id: string
          from_amount: number
          from_currency: string
          id: string
          mid_rate: number
          rate: number
          spread_bps: number
          to_account_id: string
          to_amount: number
          to_currency: string
          used_at: string | null
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "fx_quotes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_payout: {
        Args: {
          _amount: number
          _beneficiary_id: string
          _charges?: string
          _invoice_path?: string
          _purpose?: string
          _source_account: string
        }
        Returns: string
      }
      execute_conversion: { Args: { _quote_id: string }; Returns: string }
      fx_price: {
        Args: { _from: string; _to: string }
        Returns: {
          mid: number
          rate: number
          spread_bps: number
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
      open_account: {
        Args: { _currency: string; _network?: string }
        Returns: string
      }
      set_card_status: {
        Args: { _action: string; _card_id: string }
        Returns: undefined
      }
      simulate_tick: { Args: Record<PropertyKey, never>; Returns: undefined }
      submit_kyc: {
        Args: { _data: Json; _docs?: string[]; _tier: number }
        Returns: string
      }
      tier_limit_usd: { Args: { _tier: number }; Returns: number }
    }
    Enums: {
      app_role: "admin" | "user" | "staff"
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
      app_role: ["admin", "user", "staff"],
    },
  },
} as const
