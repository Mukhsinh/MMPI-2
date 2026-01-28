export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface TestAnswer {
  question_number: number;
  answer: boolean;
  answered_at: string;
}

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      audit_logs: {
        Row: {
          action_type: string
          created_at: string | null
          details: Json | null
          id: string
          ip_address: string | null
          resource_id: string
          resource_type: string
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action_type: string
          created_at?: string | null
          details?: Json | null
          id?: string
          ip_address?: string | null
          resource_id: string
          resource_type: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action_type?: string
          created_at?: string | null
          details?: Json | null
          id?: string
          ip_address?: string | null
          resource_id?: string
          resource_type?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      app_settings: {
        Row: {
          id: string
          app_name: string
          institution_name: string | null
          institution_address: string | null
          responsible_doctor: string | null
          footer_text: string
          logo_url: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          app_name?: string
          institution_name?: string | null
          institution_address?: string | null
          responsible_doctor?: string | null
          footer_text?: string
          logo_url?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          app_name?: string
          institution_name?: string | null
          institution_address?: string | null
          responsible_doctor?: string | null
          footer_text?: string
          logo_url?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      batches: {
        Row: {
          created_at: string | null
          created_by: string | null
          description: string | null
          end_date: string
          id: string
          name: string
          start_date: string
          status: string | null
          test_type: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          end_date: string
          id?: string
          name: string
          start_date: string
          status?: string | null
          test_type?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          end_date?: string
          id?: string
          name?: string
          start_date?: string
          status?: string | null
          test_type?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      clinical_notes: {
        Row: {
          created_at: string | null
          created_by: string | null
          id: string
          note_text: string
          patient_id: string | null
          test_session_id: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          note_text: string
          patient_id?: string | null
          test_session_id?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          note_text?: string
          patient_id?: string | null
          test_session_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "clinical_notes_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinical_notes_test_session_id_fkey"
            columns: ["test_session_id"]
            isOneToOne: false
            referencedRelation: "test_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      clinical_reports: {
        Row: {
          automated_interpretation: string
          custom_interpretation: string | null
          digital_signature: string | null
          generated_at: string | null
          generated_by: string | null
          id: string
          patient_id: string | null
          pdf_url: string | null
          psychogram_image_url: string | null
          published: boolean | null
          published_at: string | null
          report_type: string
          revocation_reason: string | null
          revoked: boolean | null
          revoked_at: string | null
          revoked_by: string | null
          test_session_id: string | null
          verification_code: string | null
        }
        Insert: {
          automated_interpretation: string
          custom_interpretation?: string | null
          digital_signature?: string | null
          generated_at?: string | null
          generated_by?: string | null
          id?: string
          patient_id?: string | null
          pdf_url?: string | null
          psychogram_image_url?: string | null
          published?: boolean | null
          published_at?: string | null
          report_type: string
          revocation_reason?: string | null
          revoked?: boolean | null
          revoked_at?: string | null
          revoked_by?: string | null
          test_session_id?: string | null
          verification_code?: string | null
        }
        Update: {
          automated_interpretation?: string
          custom_interpretation?: string | null
          digital_signature?: string | null
          generated_at?: string | null
          generated_by?: string | null
          id?: string
          patient_id?: string | null
          pdf_url?: string | null
          psychogram_image_url?: string | null
          published?: boolean | null
          published_at?: string | null
          report_type?: string
          revocation_reason?: string | null
          revoked?: boolean | null
          revoked_at?: string | null
          revoked_by?: string | null
          test_session_id?: string | null
          verification_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "clinical_reports_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinical_reports_test_session_id_fkey"
            columns: ["test_session_id"]
            isOneToOne: false
            referencedRelation: "test_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      help_articles: {
        Row: {
          category: string
          content: string
          created_at: string | null
          created_by: string | null
          id: string
          order_index: number | null
          title: string
          updated_at: string | null
          view_count: number | null
        }
        Insert: {
          category: string
          content: string
          created_at?: string | null
          created_by?: string | null
          id?: string
          order_index?: number | null
          title: string
          updated_at?: string | null
          view_count?: number | null
        }
        Update: {
          category?: string
          content?: string
          created_at?: string | null
          created_by?: string | null
          id?: string
          order_index?: number | null
          title?: string
          updated_at?: string | null
          view_count?: number | null
        }
        Relationships: []
      }
      help_contact_requests: {
        Row: {
          created_at: string | null
          email: string
          id: string
          message: string
          name: string
          resolved_at: string | null
          resolved_by: string | null
          status: string | null
          subject: string
        }
        Insert: {
          created_at?: string | null
          email: string
          id?: string
          message: string
          name: string
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string | null
          subject: string
        }
        Update: {
          created_at?: string | null
          email?: string
          id?: string
          message?: string
          name?: string
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string | null
          subject?: string
        }
        Relationships: []
      }
      norm_tables: {
        Row: {
          age_max: number
          age_min: number
          conversion_data: Json
          created_at: string | null
          created_by: string | null
          gender: string
          id: string
          name: string
          population_type: string
          scale_name: string
          version: number | null
        }
        Insert: {
          age_max: number
          age_min: number
          conversion_data: Json
          created_at?: string | null
          created_by?: string | null
          gender: string
          id?: string
          name: string
          population_type: string
          scale_name: string
          version?: number | null
        }
        Update: {
          age_max?: number
          age_min?: number
          conversion_data?: Json
          created_at?: string | null
          created_by?: string | null
          gender?: string
          id?: string
          name?: string
          population_type?: string
          scale_name?: string
          version?: number | null
        }
        Relationships: []
      }
      omr_scans: {
        Row: {
          created_at: string | null
          extracted_answers: Json | null
          flagged_questions: number[] | null
          id: string
          image_url: string
          participant_id: string | null
          processed_at: string | null
          processing_status: string | null
          reviewed_at: string | null
          reviewed_by: string | null
        }
        Insert: {
          created_at?: string | null
          extracted_answers?: Json | null
          flagged_questions?: number[] | null
          id?: string
          image_url: string
          participant_id?: string | null
          processed_at?: string | null
          processing_status?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
        }
        Update: {
          created_at?: string | null
          extracted_answers?: Json | null
          flagged_questions?: number[] | null
          id?: string
          image_url?: string
          participant_id?: string | null
          processed_at?: string | null
          processing_status?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "omr_scans_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "participants"
            referencedColumns: ["id"]
          },
        ]
      }
      participants: {
        Row: {
          address: string | null
          age: number
          batch_id: string | null
          created_at: string | null
          email: string | null
          gender: string
          id: string
          name: string
          phone: string | null
          test_completed_at: string | null
          test_mode: string | null
          test_started_at: string | null
          test_status: string | null
          test_token: string
        }
        Insert: {
          address?: string | null
          age: number
          batch_id?: string | null
          created_at?: string | null
          email?: string | null
          gender: string
          id?: string
          name: string
          phone?: string | null
          test_completed_at?: string | null
          test_mode?: string | null
          test_started_at?: string | null
          test_status?: string | null
          test_token: string
        }
        Update: {
          address?: string | null
          age?: number
          batch_id?: string | null
          created_at?: string | null
          email?: string | null
          gender?: string
          id?: string
          name?: string
          phone?: string | null
          test_completed_at?: string | null
          test_mode?: string | null
          test_started_at?: string | null
          test_status?: string | null
          test_token?: string
        }
        Relationships: [
          {
            foreignKeyName: "participants_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
        ]
      }
      patients: {
        Row: {
          address: string | null
          created_at: string | null
          created_by: string | null
          date_of_birth: string
          email: string | null
          gender: string
          id: string
          medical_history: string | null
          name: string
          phone: string | null
          updated_at: string | null
        }
        Insert: {
          address?: string | null
          created_at?: string | null
          created_by?: string | null
          date_of_birth: string
          email?: string | null
          gender: string
          id?: string
          medical_history?: string | null
          name: string
          phone?: string | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string | null
          created_by?: string | null
          date_of_birth?: string
          email?: string | null
          gender?: string
          id?: string
          medical_history?: string | null
          name?: string
          phone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      questions: {
        Row: {
          keyed_direction: boolean
          number: number
          scales: string[]
          text: string
        }
        Insert: {
          keyed_direction: boolean
          number: number
          scales: string[]
          text: string
        }
        Update: {
          keyed_direction?: boolean
          number?: number
          scales?: string[]
          text?: string
        }
        Relationships: []
      }
      queue_notes: {
        Row: {
          created_at: string | null
          created_by: string | null
          id: string
          note_text: string
          test_session_id: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          note_text: string
          test_session_id?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          note_text?: string
          test_session_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "queue_notes_test_session_id_fkey"
            columns: ["test_session_id"]
            isOneToOne: false
            referencedRelation: "test_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      raw_scores: {
        Row: {
          calculated_at: string | null
          id: string
          raw_score: number
          scale_name: string
          test_session_id: string | null
        }
        Insert: {
          calculated_at?: string | null
          id?: string
          raw_score: number
          scale_name: string
          test_session_id?: string | null
        }
        Update: {
          calculated_at?: string | null
          id?: string
          raw_score?: number
          scale_name?: string
          test_session_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "raw_scores_test_session_id_fkey"
            columns: ["test_session_id"]
            isOneToOne: false
            referencedRelation: "test_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      t_scores: {
        Row: {
          calculated_at: string | null
          id: string
          norm_table_id: string | null
          raw_score: number
          scale_name: string
          t_score: number
          test_session_id: string | null
        }
        Insert: {
          calculated_at?: string | null
          id?: string
          norm_table_id?: string | null
          raw_score: number
          scale_name: string
          t_score: number
          test_session_id?: string | null
        }
        Update: {
          calculated_at?: string | null
          id?: string
          norm_table_id?: string | null
          raw_score?: number
          scale_name?: string
          t_score?: number
          test_session_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "t_scores_norm_table_id_fkey"
            columns: ["norm_table_id"]
            isOneToOne: false
            referencedRelation: "norm_tables"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "t_scores_test_session_id_fkey"
            columns: ["test_session_id"]
            isOneToOne: false
            referencedRelation: "test_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      test_sessions: {
        Row: {
          answers: Json
          assigned_to: string | null
          claimed_at: string | null
          completed_at: string | null
          id: string
          participant_id: string | null
          patient_id: string | null
          priority: number | null
          queue_notes: string | null
          review_status: string | null
          reviewed_at: string | null
          started_at: string | null
          status: string | null
          test_type: string | null
        }
        Insert: {
          answers?: Json
          assigned_to?: string | null
          claimed_at?: string | null
          completed_at?: string | null
          id?: string
          participant_id?: string | null
          patient_id?: string | null
          priority?: number | null
          queue_notes?: string | null
          review_status?: string | null
          reviewed_at?: string | null
          started_at?: string | null
          status?: string | null
          test_type?: string | null
        }
        Update: {
          answers?: Json
          assigned_to?: string | null
          claimed_at?: string | null
          completed_at?: string | null
          id?: string
          participant_id?: string | null
          patient_id?: string | null
          priority?: number | null
          queue_notes?: string | null
          review_status?: string | null
          reviewed_at?: string | null
          started_at?: string | null
          status?: string | null
          test_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "test_sessions_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "participants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "test_sessions_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      user_profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          full_name: string
          id: string
          phone: string | null
          role: string
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          full_name: string
          id: string
          phone?: string | null
          role: string
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          full_name?: string
          id?: string
          phone?: string | null
          role?: string
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_user_role: { Args: { user_id?: string }; Returns: string }
      is_admin: { Args: never; Returns: boolean }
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
