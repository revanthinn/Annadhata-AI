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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      farm_images: {
        Row: {
          created_at: string
          farm_id: string
          id: string
          image_url: string
          pest_detected: string | null
          remedy: string | null
          severity: string | null
          yield_penalty: number | null
        }
        Insert: {
          created_at?: string
          farm_id: string
          id?: string
          image_url: string
          pest_detected?: string | null
          remedy?: string | null
          severity?: string | null
          yield_penalty?: number | null
        }
        Update: {
          created_at?: string
          farm_id?: string
          id?: string
          image_url?: string
          pest_detected?: string | null
          remedy?: string | null
          severity?: string | null
          yield_penalty?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "farm_images_farm_id_fkey"
            columns: ["farm_id"]
            isOneToOne: false
            referencedRelation: "farms"
            referencedColumns: ["id"]
          },
        ]
      }
      farms: {
        Row: {
          area: number
          created_at: string
          crop_type: string | null
          id: string
          latitude: number
          longitude: number
          name: string
          season: string | null
          soil_type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          area: number
          created_at?: string
          crop_type?: string | null
          id?: string
          latitude: number
          longitude: number
          name: string
          season?: string | null
          soil_type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          area?: number
          created_at?: string
          crop_type?: string | null
          id?: string
          latitude?: number
          longitude?: number
          name?: string
          season?: string | null
          soil_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      optimizations: {
        Row: {
          created_at: string
          farm_id: string
          fertilizer_advice: string
          id: string
          irrigation_advice: string
          seed_advice: string
          weather_warnings: string | null
          yield_after_optimization: number | null
        }
        Insert: {
          created_at?: string
          farm_id: string
          fertilizer_advice: string
          id?: string
          irrigation_advice: string
          seed_advice: string
          weather_warnings?: string | null
          yield_after_optimization?: number | null
        }
        Update: {
          created_at?: string
          farm_id?: string
          fertilizer_advice?: string
          id?: string
          irrigation_advice?: string
          seed_advice?: string
          weather_warnings?: string | null
          yield_after_optimization?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "optimizations_farm_id_fkey"
            columns: ["farm_id"]
            isOneToOne: false
            referencedRelation: "farms"
            referencedColumns: ["id"]
          },
        ]
      }
      predictions: {
        Row: {
          ai_summary: string
          created_at: string
          farm_id: string
          id: string
          yield_value: number
        }
        Insert: {
          ai_summary: string
          created_at?: string
          farm_id: string
          id?: string
          yield_value: number
        }
        Update: {
          ai_summary?: string
          created_at?: string
          farm_id?: string
          id?: string
          yield_value?: number
        }
        Relationships: [
          {
            foreignKeyName: "predictions_farm_id_fkey"
            columns: ["farm_id"]
            isOneToOne: false
            referencedRelation: "farms"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string | null
          id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          full_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          full_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      weather_data: {
        Row: {
          farm_id: string
          fetched_at: string
          humidity: number
          id: string
          rainfall: number
          temperature: number
          wind_speed: number
        }
        Insert: {
          farm_id: string
          fetched_at?: string
          humidity: number
          id?: string
          rainfall: number
          temperature: number
          wind_speed: number
        }
        Update: {
          farm_id?: string
          fetched_at?: string
          humidity?: number
          id?: string
          rainfall?: number
          temperature?: number
          wind_speed?: number
        }
        Relationships: [
          {
            foreignKeyName: "weather_data_farm_id_fkey"
            columns: ["farm_id"]
            isOneToOne: false
            referencedRelation: "farms"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
