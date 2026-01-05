export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      payment_requests: {
        Row: {
          amount: number
          confirmed_at: string | null
          created_at: string | null
          current_tier: number
          email: string
          id: string
          notes: string | null
          status: string | null
          target_tier: number
          user_id: string
        }
        Insert: {
          amount: number
          confirmed_at?: string | null
          created_at?: string | null
          current_tier: number
          email: string
          id?: string
          notes?: string | null
          status?: string | null
          target_tier: number
          user_id: string
        }
        Update: {
          amount?: number
          confirmed_at?: string | null
          created_at?: string | null
          current_tier?: number
          email?: string
          id?: string
          notes?: string | null
          status?: string | null
          target_tier?: number
          user_id?: string
        }
      }
      user_profiles: {
        Row: {
          avatar_url: string | null
          company: string | null
          created_at: string | null
          email: string
          full_name: string | null
          id: string
          payment_status: string | null
          phone: string | null
          subscription_end_date: string | null
          tier: number | null
          tier_name: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          company?: string | null
          created_at?: string | null
          email: string
          full_name?: string | null
          id?: string
          payment_status?: string | null
          phone?: string | null
          subscription_end_date?: string | null
          tier?: number | null
          tier_name?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          company?: string | null
          created_at?: string | null
          email?: string
          full_name?: string | null
          id?: string
          payment_status?: string | null
          phone?: string | null
          subscription_end_date?: string | null
          tier?: number | null
          tier_name?: string | null
          updated_at?: string | null
          user_id?: string
        }
      }
    }
  }
}