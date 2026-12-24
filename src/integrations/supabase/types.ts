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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      account_recovery_passkeys: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          issued_by: string
          key_hash: string
          revoked_at: string | null
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string
          id?: string
          issued_by: string
          key_hash: string
          revoked_at?: string | null
          used_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          issued_by?: string
          key_hash?: string
          revoked_at?: string | null
          used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      account_recovery_requests: {
        Row: {
          created_at: string
          id: string
          message: string
          status: string
          telegram_handle: string | null
          username: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message: string
          status?: string
          telegram_handle?: string | null
          username: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          status?: string
          telegram_handle?: string | null
          username?: string
        }
        Relationships: []
      }
      admin_audit_log: {
        Row: {
          action: string
          admin_id: string
          created_at: string
          details: Json | null
          id: string
          target_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          admin_id: string
          created_at?: string
          details?: Json | null
          id?: string
          target_user_id?: string | null
        }
        Update: {
          action?: string
          admin_id?: string
          created_at?: string
          details?: Json | null
          id?: string
          target_user_id?: string | null
        }
        Relationships: []
      }
      payment_methods: {
        Row: {
          created_at: string
          details: string
          id: string
          is_active: boolean
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details: string
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          details?: string
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      premium_subscriptions: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          paid_at: string | null
          paystack_reference: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          paid_at?: string | null
          paystack_reference?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          paid_at?: string | null
          paystack_reference?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          color: string
          created_at: string
          description: string | null
          icon_name: string
          id: string
          is_active: boolean
          name: string
          price: number
          reign_days: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          description?: string | null
          icon_name?: string
          id?: string
          is_active?: boolean
          name: string
          price: number
          reign_days?: number
          updated_at?: string
        }
        Update: {
          color?: string
          created_at?: string
          description?: string | null
          icon_name?: string
          id?: string
          is_active?: boolean
          name?: string
          price?: number
          reign_days?: number
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          balance: number
          bonus_balance: number
          created_at: string
          full_name: string
          id: string
          is_suspended: boolean
          phone: string | null
          referral_code: string | null
          referred_by: string | null
          updated_at: string
          user_id: string
          username: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          bonus_balance?: number
          created_at?: string
          full_name: string
          id?: string
          is_suspended?: boolean
          phone?: string | null
          referral_code?: string | null
          referred_by?: string | null
          updated_at?: string
          user_id: string
          username: string
        }
        Update: {
          balance?: number
          bonus_balance?: number
          created_at?: string
          full_name?: string
          id?: string
          is_suspended?: boolean
          phone?: string | null
          referral_code?: string | null
          referred_by?: string | null
          updated_at?: string
          user_id?: string
          username?: string
        }
        Relationships: []
      }
      progress_check_ins: {
        Row: {
          check_in_day: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          check_in_day?: string
          user_id: string
        }
        Update: {
          check_in_day?: string
          user_id?: string
        }
        Relationships: []
      }
      progress_milestones: {
        Row: {
          completion: number
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completion?: number
          created_at?: string
          id?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completion?: number
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      referral_reward_codes: {
        Row: {
          amount: number
          assigned_to: string
          claimed_at: string | null
          claimed_by: string | null
          code: string
          created_at: string
          id: string
          issued_by: string
          note: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          assigned_to: string
          claimed_at?: string | null
          claimed_by?: string | null
          code: string
          created_at?: string
          id?: string
          issued_by: string
          note?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          assigned_to?: string
          claimed_at?: string | null
          claimed_by?: string | null
          code?: string
          created_at?: string
          id?: string
          issued_by?: string
          note?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      referrals: {
        Row: {
          created_at: string
          id: string
          product_name: string | null
          referred_id: string
          referrer_id: string
          reward_amount: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          product_name?: string | null
          referred_id: string
          referrer_id: string
          reward_amount?: number
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          product_name?: string | null
          referred_id?: string
          referrer_id?: string
          reward_amount?: number
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      support_tickets: {
        Row: {
          admin_reply: string | null
          created_at: string
          id: string
          message: string
          replied_at: string | null
          status: string
          subject: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_reply?: string | null
          created_at?: string
          id?: string
          message: string
          replied_at?: string | null
          status?: string
          subject: string
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_reply?: string | null
          created_at?: string
          id?: string
          message?: string
          replied_at?: string | null
          status?: string
          subject?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      transactions: {
        Row: {
          amount: number
          created_at: string
          currency: string
          deposit_account: string | null
          id: string
          network_provider: string | null
          notes: string | null
          phone_number: string | null
          reference: string | null
          status: string
          txid: string | null
          type: string
          updated_at: string
          user_id: string
          verification_data: Json | null
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          currency?: string
          deposit_account?: string | null
          id?: string
          network_provider?: string | null
          notes?: string | null
          phone_number?: string | null
          reference?: string | null
          status?: string
          txid?: string | null
          type: string
          updated_at?: string
          user_id: string
          verification_data?: Json | null
          verified_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          deposit_account?: string | null
          id?: string
          network_provider?: string | null
          notes?: string | null
          phone_number?: string | null
          reference?: string | null
          status?: string
          txid?: string | null
          type?: string
          updated_at?: string
          user_id?: string
          verification_data?: Json | null
          verified_at?: string | null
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
      [_ in never]: never
    }
    Functions: {
      admin_approve_deposit: {
        Args: {
          p_admin_id: string
          p_transaction_id: string
          p_verification: Json
        }
        Returns: {
          bonus_balance: number
          credited: boolean
        }[]
      }
      admin_create_referral_code: {
        Args: {
          p_admin_id: string
          p_amount: number
          p_note?: string
          p_user_id: string
        }
        Returns: {
          code: string
        }[]
      }
      admin_credit_wallet: {
        Args: {
          p_account: string
          p_admin_id: string
          p_amount: number
          p_notes?: string
          p_user_id: string
        }
        Returns: {
          balance: number
          bonus_balance: number
        }[]
      }
      admin_generate_recovery_passkey: {
        Args: { p_user_id: string }
        Returns: {
          expires_at: string
          passkey: string
        }[]
      }
      admin_reject_deposit: {
        Args: {
          p_admin_id: string
          p_reason?: string
          p_transaction_id: string
        }
        Returns: boolean
      }
      admin_set_suspension: {
        Args: { p_admin_id: string; p_suspended: boolean; p_user_id: string }
        Returns: boolean
      }
      admin_settle_withdrawal: {
        Args: {
          p_admin_id: string
          p_approve: boolean
          p_notes?: string
          p_transaction_id: string
        }
        Returns: {
          refunded: number
          status: string
        }[]
      }
      claim_referral_code: {
        Args: { p_code: string }
        Returns: {
          amount: number
          balance: number
        }[]
      }
      consume_recovery_passkey: {
        Args: { p_key_hash: string }
        Returns: string
      }
      get_progress_streak_summary: {
        Args: Record<PropertyKey, never>
        Returns: {
          checked_in_today: boolean
          streak: number
          today: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      lookup_referrer: {
        Args: { p_code: string }
        Returns: {
          full_name: string
        }[]
      }
      process_wallet_deposit: {
        Args: {
          p_amount: number
          p_notes?: string
          p_reference: string
          p_user_id: string
        }
        Returns: {
          balance: number
          credited: boolean
        }[]
      }
      referral_prize_expired: {
        Args: { p_at: string; p_created_at: string }
        Returns: boolean
      }
      register_referral: { Args: { p_code: string }; Returns: boolean }
      save_progress_check_in: {
        Args: { p_completion: number; p_milestone_id: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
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
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
