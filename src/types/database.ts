export type TradeType = 'long' | 'short'
export type TradeStatus = 'open' | 'closed' | 'partial'

export interface Trade {
  id: string
  user_id: string
  trade_date: string
  symbol: string
  trade_type: TradeType
  entry_price: number
  exit_price: number | null
  quantity: number
  status: TradeStatus
  commission: number
  pnl: number | null
  pnl_percentage: number | null
  net_pnl: number | null
  notes: string | null
  entry_reason: string | null
  exit_reason: string | null
  emotions: string | null
  lessons_learned: string | null
  tags: string[] | null
  created_at: string
  updated_at: string
}

export interface TradeScreenshot {
  id: string
  trade_id: string
  image_url: string
  caption: string | null
  display_order: number
  created_at: string
}

export type TradeInsert = {
  id?: string
  user_id: string
  trade_date: string
  symbol: string
  trade_type: TradeType
  entry_price: number
  exit_price?: number | null
  quantity: number
  status: TradeStatus
  commission?: number
  notes?: string | null
  entry_reason?: string | null
  exit_reason?: string | null
  emotions?: string | null
  lessons_learned?: string | null
  tags?: string[] | null
  created_at?: string
  updated_at?: string
}

export type TradeUpdate = Partial<Omit<TradeInsert, 'id' | 'user_id'>>

export type TradeScreenshotInsert = {
  id?: string
  trade_id: string
  image_url: string
  caption?: string | null
  display_order?: number
  created_at?: string
}

export type TradeScreenshotUpdate = Partial<Omit<TradeScreenshotInsert, 'id'>>

export interface Database {
  public: {
    Tables: {
      trades: {
        Row: Trade
        Insert: TradeInsert
        Update: TradeUpdate
        Relationships: [
          {
            foreignKeyName: "trades_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      trade_screenshots: {
        Row: TradeScreenshot
        Insert: TradeScreenshotInsert
        Update: TradeScreenshotUpdate
        Relationships: [
          {
            foreignKeyName: "trade_screenshots_trade_id_fkey"
            columns: ["trade_id"]
            isOneToOne: false
            referencedRelation: "trades"
            referencedColumns: ["id"]
          }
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
      trade_type: TradeType
      trade_status: TradeStatus
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
