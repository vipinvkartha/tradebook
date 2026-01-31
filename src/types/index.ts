export * from './database'

// Dashboard metrics types
export interface DashboardMetrics {
  totalTrades: number
  winRate: number
  totalPnl: number
  averagePnl: number
  totalWins: number
  totalLosses: number
  profitFactor: number
  largestWin: number
  largestLoss: number
  averageWin: number
  averageLoss: number
  consecutiveWins: number
  consecutiveLosses: number
}

// Chart data types
export interface EquityCurvePoint {
  date: string
  cumulative_pnl: number
  trade_count: number
}

export interface TradeWithScreenshots {
  id: string
  user_id: string
  trade_date: string
  symbol: string
  trade_type: 'long' | 'short'
  entry_price: number
  exit_price: number | null
  quantity: number
  status: 'open' | 'closed' | 'partial'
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
  screenshots?: {
    id: string
    image_url: string
    caption: string | null
    display_order: number
  }[]
}
