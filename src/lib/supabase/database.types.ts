export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "17.2";
  };
  public: {
    Tables: {
      demo_map_points: {
        Row: { scenario_id: string; latitude: number; longitude: number; demo_zone: string; time_window: string; synthetic: boolean; disclaimer: string; created_at: string };
        Insert: { scenario_id: string; latitude: number; longitude: number; demo_zone: string; time_window: string; synthetic?: boolean; disclaimer?: string; created_at?: string };
        Update: { scenario_id?: string; latitude?: number; longitude?: number; demo_zone?: string; time_window?: string; synthetic?: boolean; disclaimer?: string; created_at?: string };
        Relationships: [];
      };
      demo_scenarios: {
        Row: { id: string; synthetic: boolean; evidence_tier: string; publication_status: string; incident_date: string; date_precision: string; city_label: string; locality_label: string; location_precision: string; coordinates: Json | null; category: string; scenario: string; source_reference: string | null; verification_status: string; confidence: number | null; generated_by: string; generation_seed: number; disclaimer: string; dataset_version: string; created_at: string };
        Insert: { id: string; synthetic?: boolean; evidence_tier?: string; publication_status?: string; incident_date: string; date_precision: string; city_label: string; locality_label: string; location_precision: string; coordinates?: Json | null; category: string; scenario: string; source_reference?: string | null; verification_status?: string; confidence?: number | null; generated_by: string; generation_seed: number; disclaimer?: string; dataset_version?: string; created_at?: string };
        Update: { id?: string; synthetic?: boolean; evidence_tier?: string; publication_status?: string; incident_date?: string; date_precision?: string; city_label?: string; locality_label?: string; location_precision?: string; coordinates?: Json | null; category?: string; scenario?: string; source_reference?: string | null; verification_status?: string; confidence?: number | null; generated_by?: string; generation_seed?: number; disclaimer?: string; dataset_version?: string; created_at?: string };
        Relationships: [];
      };
      profiles: {
        Row: {
          created_at: string;
          display_name: string | null;
          id: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          display_name?: string | null;
          id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          display_name?: string | null;
          id?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      trusted_contacts: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          phone: string;
          relationship: string | null;
          consent_confirmed: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          phone: string;
          relationship?: string | null;
          consent_confirmed: true;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          phone?: string;
          relationship?: string | null;
          consent_confirmed?: true;
          created_at?: string;
        };
        Relationships: [];
      };
      community_reports: {
        Row: {
          category: string;
          created_at: string;
          description: string;
          id: string;
          latitude: number;
          longitude: number;
          occurred_at: string | null;
          reporter_id: string;
          status: string;
          reviewed_by: string | null;
          reviewed_at: string | null;
          review_note: string | null;
          expires_at: string | null;
          review_checklist: Json;
          serious_case: boolean;
          escalation_status: string;
          escalation_reason: string | null;
          escalated_by: string | null;
          escalated_at: string | null;
        };
        Insert: {
          category: string;
          created_at?: string;
          description: string;
          id?: string;
          latitude: number;
          longitude: number;
          occurred_at?: string | null;
          reporter_id: string;
          status?: string;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          review_note?: string | null;
          expires_at?: string | null;
          review_checklist?: Json;
          serious_case?: boolean;
          escalation_status?: string;
          escalation_reason?: string | null;
          escalated_by?: string | null;
          escalated_at?: string | null;
        };
        Update: {
          category?: string;
          created_at?: string;
          description?: string;
          id?: string;
          latitude?: number;
          longitude?: number;
          occurred_at?: string | null;
          reporter_id?: string;
          status?: string;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          review_note?: string | null;
          expires_at?: string | null;
          review_checklist?: Json;
        };
        Relationships: [];
      };
      community_report_reviews: {
        Row: {
          id: string;
          report_id: string;
          reviewer_id: string;
          action: string;
          note: string | null;
          created_at: string;
          checklist: Json;
        };
        Insert: {
          id?: string;
          report_id: string;
          reviewer_id: string;
          action: string;
          note?: string | null;
          created_at?: string;
          checklist?: Json;
        };
        Update: {
          id?: string;
          report_id?: string;
          reviewer_id?: string;
          action?: string;
          note?: string | null;
          created_at?: string;
          checklist?: Json;
        };
        Relationships: [];
      };
      community_report_evidence: {
        Row: {
          byte_size: number;
          content_type: string;
          created_at: string;
          id: string;
          object_path: string;
          report_id: string;
          reporter_id: string;
        };
        Insert: {
          byte_size: number;
          content_type: string;
          created_at?: string;
          id?: string;
          object_path: string;
          report_id: string;
          reporter_id: string;
        };
        Update: {
          byte_size?: number;
          content_type?: string;
          created_at?: string;
          id?: string;
          object_path?: string;
          report_id?: string;
          reporter_id?: string;
        };
        Relationships: [];
      };
      saved_items: {
        Row: { id: string; user_id: string; item_type: string; title: string; payload: Json; created_at: string };
        Insert: { id?: string; user_id: string; item_type: string; title: string; payload?: Json; created_at?: string };
        Update: { id?: string; user_id?: string; item_type?: string; title?: string; payload?: Json; created_at?: string };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { has_moderator_access: { Args: Record<PropertyKey, never>; Returns: boolean }; can_review_community_report: { Args: { p_report_id: string }; Returns: boolean }; report_community_report_conflict: { Args: { p_report_id: string; p_reason: string }; Returns: undefined }; set_community_report_escalation: { Args: { p_report_id: string; p_action: string; p_reason: string }; Returns: undefined }; log_community_report_evidence_access: { Args: { p_evidence_id: string }; Returns: undefined }; consume_api_rate_limit: { Args: { p_bucket: string; p_subject_hash: string; p_limit: number; p_window_seconds: number }; Returns: { allowed: boolean; retry_after_seconds: number }[] } };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;
type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends { Insert: infer I }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends { Update: infer U }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
