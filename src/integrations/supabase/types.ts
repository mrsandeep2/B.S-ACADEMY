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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      admins: {
        Row: {
          created_at: string
          email: string | null
          full_name: string
          id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      attendance: {
        Row: {
          class: string
          created_at: string
          date: string
          id: string
          status: string
          student_admission_no: string | null
          student_name: string
          teacher_user_id: string
        }
        Insert: {
          class: string
          created_at?: string
          date?: string
          id?: string
          status?: string
          student_admission_no?: string | null
          student_name: string
          teacher_user_id: string
        }
        Update: {
          class?: string
          created_at?: string
          date?: string
          id?: string
          status?: string
          student_admission_no?: string | null
          student_name?: string
          teacher_user_id?: string
        }
        Relationships: []
      }
      completed_students: {
        Row: {
          academic_year: string | null
          address: string | null
          admission_no: string
          completion_year: string
          created_at: string
          dob: string | null
          father_name: string | null
          final_class: string
          full_name: string
          gender: string | null
          id: string
          mother_name: string | null
          notes: string | null
          original_student_id: string | null
          phone: string | null
          photo_url: string | null
          section: string | null
          user_id: string | null
        }
        Insert: {
          academic_year?: string | null
          address?: string | null
          admission_no: string
          completion_year: string
          created_at?: string
          dob?: string | null
          father_name?: string | null
          final_class: string
          full_name?: string
          gender?: string | null
          id?: string
          mother_name?: string | null
          notes?: string | null
          original_student_id?: string | null
          phone?: string | null
          photo_url?: string | null
          section?: string | null
          user_id?: string | null
        }
        Update: {
          academic_year?: string | null
          address?: string | null
          admission_no?: string
          completion_year?: string
          created_at?: string
          dob?: string | null
          father_name?: string | null
          final_class?: string
          full_name?: string
          gender?: string | null
          id?: string
          mother_name?: string | null
          notes?: string | null
          original_student_id?: string | null
          phone?: string | null
          photo_url?: string | null
          section?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          admission_no: string | null
          created_at: string
          id: string
          is_read: boolean
          message: string
          parent_name: string
          phone: string
          student_name: string
        }
        Insert: {
          admission_no?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          parent_name: string
          phone: string
          student_name: string
        }
        Update: {
          admission_no?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          parent_name?: string
          phone?: string
          student_name?: string
        }
        Relationships: []
      }
      exam_marks: {
        Row: {
          created_at: string
          entered_by: string | null
          exam_id: string
          exam_subject_id: string
          id: string
          marks_obtained: number
          student_admission_no: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          entered_by?: string | null
          exam_id: string
          exam_subject_id: string
          id?: string
          marks_obtained?: number
          student_admission_no: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          entered_by?: string | null
          exam_id?: string
          exam_subject_id?: string
          id?: string
          marks_obtained?: number
          student_admission_no?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "exam_marks_exam_id_fkey"
            columns: ["exam_id"]
            isOneToOne: false
            referencedRelation: "exams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exam_marks_exam_subject_id_fkey"
            columns: ["exam_subject_id"]
            isOneToOne: false
            referencedRelation: "exam_subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      exam_subjects: {
        Row: {
          created_at: string
          end_time: string | null
          exam_date: string | null
          exam_id: string
          id: string
          max_marks: number
          passing_marks: number
          shift: string | null
          sort_order: number
          start_time: string | null
          subject_name: string
        }
        Insert: {
          created_at?: string
          end_time?: string | null
          exam_date?: string | null
          exam_id: string
          id?: string
          max_marks?: number
          passing_marks?: number
          shift?: string | null
          sort_order?: number
          start_time?: string | null
          subject_name: string
        }
        Update: {
          created_at?: string
          end_time?: string | null
          exam_date?: string | null
          exam_id?: string
          id?: string
          max_marks?: number
          passing_marks?: number
          shift?: string | null
          sort_order?: number
          start_time?: string | null
          subject_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "exam_subjects_exam_id_fkey"
            columns: ["exam_id"]
            isOneToOne: false
            referencedRelation: "exams"
            referencedColumns: ["id"]
          },
        ]
      }
      exams: {
        Row: {
          academic_year: string
          class: string
          created_at: string
          end_date: string | null
          id: string
          is_published: boolean
          name: string
          published_by: string | null
          start_date: string | null
          updated_at: string
        }
        Insert: {
          academic_year: string
          class: string
          created_at?: string
          end_date?: string | null
          id?: string
          is_published?: boolean
          name: string
          published_by?: string | null
          start_date?: string | null
          updated_at?: string
        }
        Update: {
          academic_year?: string
          class?: string
          created_at?: string
          end_date?: string | null
          id?: string
          is_published?: boolean
          name?: string
          published_by?: string | null
          start_date?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      fee_payments: {
        Row: {
          academic_year: string
          amount_paid: number
          class: string
          created_at: string
          fee_type: string
          id: string
          payment_date: string
          payment_mode: string
          payment_month: string | null
          receipt_number: string
          recorded_by: string | null
          remarks: string | null
          student_admission_no: string
          student_name: string
        }
        Insert: {
          academic_year: string
          amount_paid?: number
          class: string
          created_at?: string
          fee_type: string
          id?: string
          payment_date?: string
          payment_mode?: string
          payment_month?: string | null
          receipt_number: string
          recorded_by?: string | null
          remarks?: string | null
          student_admission_no: string
          student_name: string
        }
        Update: {
          academic_year?: string
          amount_paid?: number
          class?: string
          created_at?: string
          fee_type?: string
          id?: string
          payment_date?: string
          payment_mode?: string
          payment_month?: string | null
          receipt_number?: string
          recorded_by?: string | null
          remarks?: string | null
          student_admission_no?: string
          student_name?: string
        }
        Relationships: []
      }
      fee_structure: {
        Row: {
          academic_year: string
          amount: number
          class: string
          created_at: string
          fee_type: string
          id: string
          is_optional: boolean
          route_name: string | null
          updated_at: string
        }
        Insert: {
          academic_year: string
          amount?: number
          class: string
          created_at?: string
          fee_type: string
          id?: string
          is_optional?: boolean
          route_name?: string | null
          updated_at?: string
        }
        Update: {
          academic_year?: string
          amount?: number
          class?: string
          created_at?: string
          fee_type?: string
          id?: string
          is_optional?: boolean
          route_name?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      gallery_items: {
        Row: {
          category: string
          created_at: string
          id: string
          media_type: string
          media_url: string
          thumbnail_url: string | null
          title: string
          updated_at: string
        }
        Insert: {
          category: string
          created_at?: string
          id?: string
          media_type: string
          media_url: string
          thumbnail_url?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          media_type?: string
          media_url?: string
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      hero_banners: {
        Row: {
          badge: string
          created_at: string
          id: string
          image_url: string
          is_active: boolean
          sort_order: number
          subtitle: string
          title: string
          updated_at: string
        }
        Insert: {
          badge?: string
          created_at?: string
          id?: string
          image_url: string
          is_active?: boolean
          sort_order?: number
          subtitle: string
          title: string
          updated_at?: string
        }
        Update: {
          badge?: string
          created_at?: string
          id?: string
          image_url?: string
          is_active?: boolean
          sort_order?: number
          subtitle?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      homework: {
        Row: {
          assigned_by: string | null
          class: string
          created_at: string
          description: string
          due_date: string
          id: string
          is_published: boolean
          section: string | null
          subject: string
          teacher_name: string | null
          title: string
          updated_at: string
        }
        Insert: {
          assigned_by?: string | null
          class: string
          created_at?: string
          description?: string
          due_date: string
          id?: string
          is_published?: boolean
          section?: string | null
          subject: string
          teacher_name?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          assigned_by?: string | null
          class?: string
          created_at?: string
          description?: string
          due_date?: string
          id?: string
          is_published?: boolean
          section?: string | null
          subject?: string
          teacher_name?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      left_students: {
        Row: {
          academic_year: string | null
          address: string | null
          admission_no: string
          created_at: string
          dob: string | null
          father_name: string | null
          full_name: string
          gender: string | null
          id: string
          last_class: string
          left_date: string | null
          mother_name: string | null
          original_student_id: string | null
          phone: string | null
          photo_url: string | null
          reason: string | null
          section: string | null
          user_id: string | null
        }
        Insert: {
          academic_year?: string | null
          address?: string | null
          admission_no: string
          created_at?: string
          dob?: string | null
          father_name?: string | null
          full_name?: string
          gender?: string | null
          id?: string
          last_class: string
          left_date?: string | null
          mother_name?: string | null
          original_student_id?: string | null
          phone?: string | null
          photo_url?: string | null
          reason?: string | null
          section?: string | null
          user_id?: string | null
        }
        Update: {
          academic_year?: string | null
          address?: string | null
          admission_no?: string
          created_at?: string
          dob?: string | null
          father_name?: string | null
          full_name?: string
          gender?: string | null
          id?: string
          last_class?: string
          left_date?: string | null
          mother_name?: string | null
          original_student_id?: string | null
          phone?: string | null
          photo_url?: string | null
          reason?: string | null
          section?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      mentor_profiles: {
        Row: {
          created_at: string
          facebook_url: string | null
          full_name: string
          id: string
          instagram_url: string | null
          is_active: boolean
          photo_url: string | null
          sort_order: number
          subject: string
          twitter_url: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          facebook_url?: string | null
          full_name: string
          id?: string
          instagram_url?: string | null
          is_active?: boolean
          photo_url?: string | null
          sort_order?: number
          subject?: string
          twitter_url?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          facebook_url?: string | null
          full_name?: string
          id?: string
          instagram_url?: string | null
          is_active?: boolean
          photo_url?: string | null
          sort_order?: number
          subject?: string
          twitter_url?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      notices: {
        Row: {
          category: string
          content: string
          created_at: string
          id: string
          is_active: boolean
          priority: number
          title: string
          updated_at: string
        }
        Insert: {
          category?: string
          content: string
          created_at?: string
          id?: string
          is_active?: boolean
          priority?: number
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          content?: string
          created_at?: string
          id?: string
          is_active?: boolean
          priority?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          academic_year: string | null
          address: string | null
          admission_no: string | null
          class: string | null
          created_at: string
          dob: string | null
          email: string | null
          father_name: string | null
          full_name: string
          gender: string | null
          id: string
          mother_name: string | null
          phone: string | null
          section: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          academic_year?: string | null
          address?: string | null
          admission_no?: string | null
          class?: string | null
          created_at?: string
          dob?: string | null
          email?: string | null
          father_name?: string | null
          full_name?: string
          gender?: string | null
          id?: string
          mother_name?: string | null
          phone?: string | null
          section?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          academic_year?: string | null
          address?: string | null
          admission_no?: string | null
          class?: string | null
          created_at?: string
          dob?: string | null
          email?: string | null
          father_name?: string | null
          full_name?: string
          gender?: string | null
          id?: string
          mother_name?: string | null
          phone?: string | null
          section?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      student_results: {
        Row: {
          class: string
          created_at: string
          grade: string | null
          id: string
          percentage: number | null
          photo_url: string | null
          session: string
          student_name: string
          total_obtained_marks: number
          total_weightage: number
        }
        Insert: {
          class: string
          created_at?: string
          grade?: string | null
          id?: string
          percentage?: number | null
          photo_url?: string | null
          session: string
          student_name: string
          total_obtained_marks?: number
          total_weightage?: number
        }
        Update: {
          class?: string
          created_at?: string
          grade?: string | null
          id?: string
          percentage?: number | null
          photo_url?: string | null
          session?: string
          student_name?: string
          total_obtained_marks?: number
          total_weightage?: number
        }
        Relationships: []
      }
      students: {
        Row: {
          academic_year: string | null
          address: string | null
          admission_no: string | null
          class: string | null
          created_at: string
          dob: string | null
          email: string | null
          father_name: string | null
          full_name: string
          gender: string | null
          id: string
          is_blocked: boolean
          mother_name: string | null
          phone: string | null
          section: string | null
          transport_route: string | null
          user_id: string
        }
        Insert: {
          academic_year?: string | null
          address?: string | null
          admission_no?: string | null
          class?: string | null
          created_at?: string
          dob?: string | null
          email?: string | null
          father_name?: string | null
          full_name?: string
          gender?: string | null
          id?: string
          is_blocked?: boolean
          mother_name?: string | null
          phone?: string | null
          section?: string | null
          transport_route?: string | null
          user_id: string
        }
        Update: {
          academic_year?: string | null
          address?: string | null
          admission_no?: string | null
          class?: string | null
          created_at?: string
          dob?: string | null
          email?: string | null
          father_name?: string | null
          full_name?: string
          gender?: string | null
          id?: string
          is_blocked?: boolean
          mother_name?: string | null
          phone?: string | null
          section?: string | null
          transport_route?: string | null
          user_id?: string
        }
        Relationships: []
      }
      teacher_results: {
        Row: {
          class: string
          created_at: string
          grade: string | null
          id: string
          is_published: boolean
          marks_obtained: number
          percentage: number | null
          published_by: string | null
          session: string
          student_admission_no: string | null
          student_name: string
          subject: string
          teacher_user_id: string
          total_marks: number
          updated_at: string
        }
        Insert: {
          class: string
          created_at?: string
          grade?: string | null
          id?: string
          is_published?: boolean
          marks_obtained?: number
          percentage?: number | null
          published_by?: string | null
          session?: string
          student_admission_no?: string | null
          student_name: string
          subject?: string
          teacher_user_id: string
          total_marks?: number
          updated_at?: string
        }
        Update: {
          class?: string
          created_at?: string
          grade?: string | null
          id?: string
          is_published?: boolean
          marks_obtained?: number
          percentage?: number | null
          published_by?: string | null
          session?: string
          student_admission_no?: string | null
          student_name?: string
          subject?: string
          teacher_user_id?: string
          total_marks?: number
          updated_at?: string
        }
        Relationships: []
      }
      teachers: {
        Row: {
          admission_no: string | null
          assigned_class: string | null
          assigned_classes: string[] | null
          created_at: string
          email: string | null
          full_name: string
          id: string
          is_mentor: boolean
          phone: string | null
          subject: string | null
          subjects: string[] | null
          user_id: string
        }
        Insert: {
          admission_no?: string | null
          assigned_class?: string | null
          assigned_classes?: string[] | null
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          is_mentor?: boolean
          phone?: string | null
          subject?: string | null
          subjects?: string[] | null
          user_id: string
        }
        Update: {
          admission_no?: string | null
          assigned_class?: string | null
          assigned_classes?: string[] | null
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          is_mentor?: boolean
          phone?: string | null
          subject?: string | null
          subjects?: string[] | null
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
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
      get_email_by_admission_no: {
        Args: { _admission_no: string }
        Returns: string
      }
      get_user_role: { Args: { _user_id: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "teacher" | "student"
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
    Enums: {
      app_role: ["admin", "teacher", "student"],
    },
  },
} as const
