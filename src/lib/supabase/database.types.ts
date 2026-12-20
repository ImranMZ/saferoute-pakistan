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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      assistance_requests: {
        Row: {
          assigned_by: string | null
          assigned_unit_id: string | null
          category: string
          created_at: string
          description: string
          id: string
          latitude: number
          longitude: number
          requester_id: string
          resolved_at: string | null
          service_type: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_by?: string | null
          assigned_unit_id?: string | null
          category: string
          created_at?: string
          description?: string
          id?: string
          latitude: number
          longitude: number
          requester_id: string
          resolved_at?: string | null
          service_type: string
          status?: string
          updated_at?: string
        }
        Update: {
          assigned_by?: string | null
          assigned_unit_id?: string | null
          category?: string
          created_at?: string
          description?: string
          id?: string
          latitude?: number
          longitude?: number
          requester_id?: string
          resolved_at?: string | null
          service_type?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "assistance_requests_assigned_unit_id_fkey",
            columns: ["assigned_unit_id"],
            isOneToOne: false,
            referencedRelation: "patrol_units",
            referencedColumns: ["id"]
          }
        ]
      }
      community_report_evidence: {
        Row: {
          byte_size: number
          content_type: string
          created_at: string
          id: string
          object_path: string
          report_id: string
          reporter_id: string
        }
        ComputedFields: never
        Insert: {
          byte_size: number
          content_type: string
          created_at?: string
          id?: string
          object_path: string
          report_id: string
          reporter_id: string
        }
        Update: {
          byte_size?: number
          content_type?: string
          created_at?: string
          id?: string
          object_path?: string
          report_id?: string
          reporter_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_report_evidence_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "community_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      community_report_reviews: {
        Row: {
          action: string
          checklist: NonNullable<Json>
          created_at: string
          id: string
          note: string | null
          report_id: string
          reviewer_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          checklist?: NonNullable<Json>
          created_at?: string
          id?: string
          note?: string | null
          report_id: string
          reviewer_id: string
        }
        Update: {
          action?: string
          checklist?: NonNullable<Json>
          created_at?: string
          id?: string
          note?: string | null
          report_id?: string
          reviewer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_report_reviews_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "community_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      community_reports: {
        Row: {
          category: string
          created_at: string
          description: string
          escalated_at: string | null
          escalated_by: string | null
          escalation_reason: string | null
          escalation_status: string
          expires_at: string | null
          id: string
          latitude: number
          longitude: number
          occurred_at: string | null
          reporter_id: string
          review_checklist: NonNullable<Json>
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          serious_case: boolean
          status: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          description: string
          escalated_at?: string | null
          escalated_by?: string | null
          escalation_reason?: string | null
          escalation_status?: string
          expires_at?: string | null
          id?: string
          latitude: number
          longitude: number
          occurred_at?: string | null
          reporter_id: string
          review_checklist?: NonNullable<Json>
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          serious_case?: boolean
          status?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          escalated_at?: string | null
          escalated_by?: string | null
          escalation_reason?: string | null
          escalation_status?: string
          expires_at?: string | null
          id?: string
          latitude?: number
          longitude?: number
          occurred_at?: string | null
          reporter_id?: string
          review_checklist?: NonNullable<Json>
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          serious_case?: boolean
          status?: string
        }
        Relationships: []
      }
      demo_map_points: {
        Row: {
          created_at: string
          demo_zone: string
          disclaimer: string
          latitude: number
          longitude: number
          scenario_id: string
          synthetic: boolean
          time_window: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          demo_zone: string
          disclaimer?: string
          latitude: number
          longitude: number
          scenario_id: string
          synthetic?: boolean
          time_window: string
        }
        Update: {
          created_at?: string
          demo_zone?: string
          disclaimer?: string
          latitude?: number
          longitude?: number
          scenario_id?: string
          synthetic?: boolean
          time_window?: string
        }
        Relationships: [
          {
            foreignKeyName: "demo_map_points_scenario_id_fkey"
            columns: ["scenario_id"]
            isOneToOne: true
            referencedRelation: "demo_scenarios"
            referencedColumns: ["id"]
          },
        ]
      }
      demo_scenarios: {
        Row: {
          category: string
          city_label: string
          confidence: number | null
          coordinates: Json | null
          created_at: string
          dataset_version: string
          date_precision: string
          disclaimer: string
          evidence_tier: string
          generated_by: string
          generation_seed: number
          id: string
          incident_date: string
          locality_label: string
          location_precision: string
          publication_status: string
          scenario: string
          source_reference: string | null
          synthetic: boolean
          verification_status: string
        }
        ComputedFields: never
        Insert: {
          category: string
          city_label: string
          confidence?: number | null
          coordinates?: Json | null
          created_at?: string
          dataset_version?: string
          date_precision: string
          disclaimer?: string
          evidence_tier?: string
          generated_by: string
          generation_seed: number
          id: string
          incident_date: string
          locality_label: string
          location_precision: string
          publication_status?: string
          scenario: string
          source_reference?: string | null
          synthetic?: boolean
          verification_status?: string
        }
        Update: {
          category?: string
          city_label?: string
          confidence?: number | null
          coordinates?: Json | null
          created_at?: string
          dataset_version?: string
          date_precision?: string
          disclaimer?: string
          evidence_tier?: string
          generated_by?: string
          generation_seed?: number
          id?: string
          incident_date?: string
          locality_label?: string
          location_precision?: string
          publication_status?: string
          scenario?: string
          source_reference?: string | null
          synthetic?: boolean
          verification_status?: string
        }
        Relationships: []
      }
      patrol_units: {
        Row: {
          id: string
          unit_code: string
          call_sign: string
          vehicle_type: string
          agency_label: string
          officer_user_id: string | null
          on_duty: boolean
          status: string
          current_lat: number | null
          current_lng: number | null
          location_accuracy_m: number | null
          last_seen_at: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          unit_code: string
          call_sign: string
          vehicle_type: string
          agency_label?: string
          officer_user_id?: string | null
          on_duty?: boolean
          status?: string
          current_lat?: number | null
          current_lng?: number | null
          location_accuracy_m?: number | null
          last_seen_at?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          unit_code?: string
          call_sign?: string
          vehicle_type?: string
          agency_label?: string
          officer_user_id?: string | null
          on_duty?: boolean
          status?: string
          current_lat?: number | null
          current_lng?: number | null
          location_accuracy_m?: number | null
          last_seen_at?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      patrol_location_updates: {
        Row: {
          id: string
          unit_id: string
          latitude: number
          longitude: number
          accuracy_m: number | null
          recorded_at: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          unit_id: string
          latitude: number
          longitude: number
          accuracy_m?: number | null
          recorded_at?: string
        }
        Update: {
          id?: string
          unit_id?: string
          latitude?: number
          longitude?: number
          accuracy_m?: number | null
          recorded_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "patrol_location_updates_unit_id_fkey",
            columns: ["unit_id"],
            isOneToOne: false,
            referencedRelation: "patrol_units",
            referencedColumns: ["id"]
          }
        ]
      }
      patrol_assignments: {
        Row: {
          id: string
          request_id: string
          unit_id: string
          assigned_by: string
          assigned_at: string
          accepted_at: string | null
          declined_at: string | null
          completed_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          request_id: string
          unit_id: string
          assigned_by: string
          assigned_at?: string
          accepted_at?: string | null
          declined_at?: string | null
          completed_at?: string | null
          status?: string
        }
        Update: {
          id?: string
          request_id?: string
          unit_id?: string
          assigned_by?: string
          assigned_at?: string
          accepted_at?: string | null
          declined_at?: string | null
          completed_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "patrol_assignments_request_id_fkey",
            columns: ["request_id"],
            isOneToOne: false,
            referencedRelation: "assistance_requests",
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patrol_assignments_unit_id_fkey",
            columns: ["unit_id"],
            isOneToOne: false,
            referencedRelation: "patrol_units",
            referencedColumns: ["id"]
          }
        ]
      }
      patrol_audit_events: {
        Row: {
          id: number
          actor_id: string | null
          unit_id: string | null
          request_id: string | null
          action: string
          details: Json
          created_at: string
        }
        ComputedFields: never
        Insert: {
          id: number
          actor_id?: string | null
          unit_id?: string | null
          request_id?: string | null
          action: string
          details?: Json
          created_at?: string
        }
        Update: {
          id?: number
          actor_id?: string | null
          unit_id?: string | null
          request_id?: string | null
          action?: string
          details?: Json
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "patrol_audit_events_request_id_fkey",
            columns: ["request_id"],
            isOneToOne: false,
            referencedRelation: "assistance_requests",
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patrol_audit_events_unit_id_fkey",
            columns: ["unit_id"],
            isOneToOne: false,
            referencedRelation: "patrol_units",
            referencedColumns: ["id"]
          }
        ]
      }
      safety_synthetic_records: {
        Row: {
          id: string
          dataset_version: string
          synthetic: boolean
          record_origin: string
          publication_status: string
          verification_status: string
          category: string
          title: string
          description: string
          severity: string
          city_code: string
          city_label: string
          fictional_zone: string
          latitude: number
          longitude: number
          sample_date: string
          time_window: string
          source_label: string
          disclaimer: string
          created_at: string
        }
        ComputedFields: never
        Insert: {
          id: string
          dataset_version?: string
          synthetic?: boolean
          record_origin?: string
          publication_status?: string
          verification_status?: string
          category: string
          title: string
          description: string
          severity: string
          city_code: string
          city_label: string
          fictional_zone: string
          latitude: number
          longitude: number
          sample_date: string
          time_window: string
          source_label?: string
          disclaimer?: string
          created_at?: string
        }
        Update: {
          id?: string
          dataset_version?: string
          synthetic?: boolean
          record_origin?: string
          publication_status?: string
          verification_status?: string
          category?: string
          title?: string
          description?: string
          severity?: string
          city_code?: string
          city_label?: string
          fictional_zone?: string
          latitude?: number
          longitude?: number
          sample_date?: string
          time_window?: string
          source_label?: string
          disclaimer?: string
          created_at?: string
        }
        Relationships: []
      }
      exhibition_synthetic_records: {
        Row: {
          id: string
          scenario_id: string
          workflow_group: string
          feature: string
          record_type: string
          title: string
          status: string
          city_label: string
          fictional_zone: string
          occurred_at: string
          summary: string
          related_ids: string[]
          payload: Json
          synthetic: boolean
          publication_status: string
          disclaimer: string
          dataset_version: string
          created_at: string
        }
        ComputedFields: never
        Insert: {
          id: string
          scenario_id: string
          workflow_group: string
          feature: string
          record_type: string
          title: string
          status: string
          city_label: string
          fictional_zone: string
          occurred_at: string
          summary: string
          related_ids?: string[]
          payload?: Json
          synthetic?: boolean
          publication_status?: string
          disclaimer?: string
          dataset_version?: string
          created_at?: string
        }
        Update: {
          id?: string
          scenario_id?: string
          workflow_group?: string
          feature?: string
          record_type?: string
          title?: string
          status?: string
          city_label?: string
          fictional_zone?: string
          occurred_at?: string
          summary?: string
          related_ids?: string[]
          payload?: Json
          synthetic?: boolean
          publication_status?: string
          disclaimer?: string
          dataset_version?: string
          created_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      punjab_demo_map_points: {
        Row: {
          created_at: string
          demo_area: string
          disclaimer: string
          latitude: number
          longitude: number
          scenario_id: string
          synthetic: boolean
          time_window: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          demo_area: string
          disclaimer?: string
          latitude: number
          longitude: number
          scenario_id: string
          synthetic?: boolean
          time_window: string
        }
        Update: {
          created_at?: string
          demo_area?: string
          disclaimer?: string
          latitude?: number
          longitude?: number
          scenario_id?: string
          synthetic?: boolean
          time_window?: string
        }
        Relationships: [
          {
            foreignKeyName: "punjab_demo_map_points_scenario_id_fkey"
            columns: ["scenario_id"]
            isOneToOne: true
            referencedRelation: "punjab_demo_scenarios"
            referencedColumns: ["id"]
          },
        ]
      }
      punjab_demo_scenarios: {
        Row: {
          category: string
          city_code: string
          city_label: string
          confidence: number | null
          created_at: string
          dataset_version: string
          date_precision: string
          disclaimer: string
          district_label: string
          evidence_tier: string
          generated_by: string
          generation_seed: number
          id: string
          incident_date: string
          locality_label: string
          location_precision: string
          publication_status: string
          scenario: string
          source_reference: string | null
          synthetic: boolean
          verification_status: string
        }
        ComputedFields: never
        Insert: {
          category: string
          city_code: string
          city_label: string
          confidence?: number | null
          created_at?: string
          dataset_version?: string
          date_precision?: string
          disclaimer?: string
          district_label: string
          evidence_tier?: string
          generated_by: string
          generation_seed: number
          id: string
          incident_date: string
          locality_label: string
          location_precision?: string
          publication_status?: string
          scenario: string
          source_reference?: string | null
          synthetic?: boolean
          verification_status?: string
        }
        Update: {
          category?: string
          city_code?: string
          city_label?: string
          confidence?: number | null
          created_at?: string
          dataset_version?: string
          date_precision?: string
          disclaimer?: string
          district_label?: string
          evidence_tier?: string
          generated_by?: string
          generation_seed?: number
          id?: string
          incident_date?: string
          locality_label?: string
          location_precision?: string
          publication_status?: string
          scenario?: string
          source_reference?: string | null
          synthetic?: boolean
          verification_status?: string
        }
        Relationships: []
      }
      saved_items: {
        Row: {
          created_at: string
          id: string
          item_type: string
          payload: NonNullable<Json>
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item_type: string
          payload?: NonNullable<Json>
          title: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          item_type?: string
          payload?: NonNullable<Json>
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      trusted_contacts: {
        Row: {
          consent_confirmed: boolean
          created_at: string
          id: string
          name: string
          phone: string
          relationship: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          consent_confirmed?: boolean
          created_at?: string
          id?: string
          name: string
          phone: string
          relationship?: string | null
          user_id: string
        }
        Update: {
          consent_confirmed?: boolean
          created_at?: string
          id?: string
          name?: string
          phone?: string
          relationship?: string | null
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_review_community_report: {
        Args: { p_report_id: string }
        Returns: boolean
      }
      consume_api_rate_limit: {
        Args: {
          p_bucket: string
          p_limit: number
          p_subject_hash: string
          p_window_seconds: number
        }
        Returns: {
          allowed: boolean
          retry_after_seconds: number
        }[]
      }
      has_moderator_access: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      log_community_report_evidence_access: {
        Args: { p_evidence_id: string }
        Returns: undefined
      }
      report_community_report_conflict: {
        Args: { p_reason: string; p_report_id: string }
        Returns: undefined
      }
      set_community_report_escalation: {
        Args: { p_action: string; p_reason: string; p_report_id: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
