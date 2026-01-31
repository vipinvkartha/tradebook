'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { TradeFormValues } from '@/lib/validations/trade'
import type { Trade, TradeWithScreenshots, DashboardMetrics, EquityCurvePoint } from '@/types'

export async function createTrade(data: TradeFormValues) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Unauthorized' }
  }

  const { data: trade, error } = await supabase
    .from('trades')
    .insert({
      user_id: user.id,
      trade_date: data.trade_date.toISOString(),
      symbol: data.symbol,
      trade_type: data.trade_type,
      entry_price: data.entry_price,
      exit_price: data.exit_price ?? null,
      quantity: data.quantity,
      status: data.status,
      commission: data.commission ?? 0,
      notes: data.notes ?? null,
      entry_reason: data.entry_reason ?? null,
      exit_reason: data.exit_reason ?? null,
      emotions: data.emotions ?? null,
      lessons_learned: data.lessons_learned ?? null,
      tags: data.tags ?? null,
    })
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/trades')
  revalidatePath('/')
  return { data: trade }
}

export async function updateTrade(id: string, data: TradeFormValues) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Unauthorized' }
  }

  const { data: trade, error } = await supabase
    .from('trades')
    .update({
      trade_date: data.trade_date.toISOString(),
      symbol: data.symbol,
      trade_type: data.trade_type,
      entry_price: data.entry_price,
      exit_price: data.exit_price ?? null,
      quantity: data.quantity,
      status: data.status,
      commission: data.commission ?? 0,
      notes: data.notes ?? null,
      entry_reason: data.entry_reason ?? null,
      exit_reason: data.exit_reason ?? null,
      emotions: data.emotions ?? null,
      lessons_learned: data.lessons_learned ?? null,
      tags: data.tags ?? null,
    })
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/trades')
  revalidatePath(`/trades/${id}`)
  revalidatePath('/')
  return { data: trade }
}

export async function deleteTrade(id: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Unauthorized' }
  }

  const { error } = await supabase
    .from('trades')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/trades')
  revalidatePath('/')
  return { success: true }
}

export async function getTrades(filters?: {
  startDate?: Date | null
  endDate?: Date | null
  symbol?: string
  status?: string
  result?: string
  trade_type?: string
}): Promise<{ data?: Trade[]; error?: string }> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Unauthorized' }
  }

  let query = supabase
    .from('trades')
    .select('*')
    .eq('user_id', user.id)
    .order('trade_date', { ascending: false })

  if (filters?.startDate) {
    query = query.gte('trade_date', filters.startDate.toISOString())
  }

  if (filters?.endDate) {
    query = query.lte('trade_date', filters.endDate.toISOString())
  }

  if (filters?.symbol) {
    query = query.ilike('symbol', `%${filters.symbol}%`)
  }

  if (filters?.status && filters.status !== 'all') {
    query = query.eq('status', filters.status)
  }

  if (filters?.trade_type && filters.trade_type !== 'all') {
    query = query.eq('trade_type', filters.trade_type)
  }

  const { data, error } = await query

  if (error) {
    return { error: error.message }
  }

  let filteredData = data

  // Filter by result (win/loss) - needs to be done client-side since it's based on net_pnl
  if (filters?.result && filters.result !== 'all') {
    filteredData = data.filter((trade) => {
      if (trade.net_pnl === null) return false
      if (filters.result === 'win') return trade.net_pnl > 0
      if (filters.result === 'loss') return trade.net_pnl < 0
      return true
    })
  }

  return { data: filteredData as Trade[] }
}

export async function getTradeById(id: string): Promise<{ data?: TradeWithScreenshots; error?: string }> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Unauthorized' }
  }

  const { data: trade, error: tradeError } = await supabase
    .from('trades')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (tradeError) {
    return { error: tradeError.message }
  }

  const { data: screenshots } = await supabase
    .from('trade_screenshots')
    .select('id, image_url, caption, display_order')
    .eq('trade_id', id)
    .order('display_order', { ascending: true })

  return {
    data: {
      ...trade,
      screenshots: screenshots ?? [],
    } as TradeWithScreenshots,
  }
}

export async function getRecentTrades(limit: number = 5): Promise<{ data?: Trade[]; error?: string }> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Unauthorized' }
  }

  const { data, error } = await supabase
    .from('trades')
    .select('*')
    .eq('user_id', user.id)
    .order('trade_date', { ascending: false })
    .limit(limit)

  if (error) {
    return { error: error.message }
  }

  return { data: data as Trade[] }
}

export async function getDashboardMetrics(): Promise<{ data?: DashboardMetrics; error?: string }> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Unauthorized' }
  }

  const { data: trades, error } = await supabase
    .from('trades')
    .select('net_pnl, status')
    .eq('user_id', user.id)
    .eq('status', 'closed')

  if (error) {
    return { error: error.message }
  }

  const closedTrades = trades.filter((t) => t.net_pnl !== null)
  const wins = closedTrades.filter((t) => (t.net_pnl ?? 0) > 0)
  const losses = closedTrades.filter((t) => (t.net_pnl ?? 0) < 0)

  const totalPnl = closedTrades.reduce((sum, t) => sum + (t.net_pnl ?? 0), 0)
  const totalWinAmount = wins.reduce((sum, t) => sum + (t.net_pnl ?? 0), 0)
  const totalLossAmount = Math.abs(losses.reduce((sum, t) => sum + (t.net_pnl ?? 0), 0))

  const metrics: DashboardMetrics = {
    totalTrades: closedTrades.length,
    winRate: closedTrades.length > 0 ? (wins.length / closedTrades.length) * 100 : 0,
    totalPnl,
    averagePnl: closedTrades.length > 0 ? totalPnl / closedTrades.length : 0,
    totalWins: wins.length,
    totalLosses: losses.length,
    profitFactor: totalLossAmount > 0 ? totalWinAmount / totalLossAmount : totalWinAmount > 0 ? Infinity : 0,
    largestWin: wins.length > 0 ? Math.max(...wins.map((t) => t.net_pnl ?? 0)) : 0,
    largestLoss: losses.length > 0 ? Math.min(...losses.map((t) => t.net_pnl ?? 0)) : 0,
    averageWin: wins.length > 0 ? totalWinAmount / wins.length : 0,
    averageLoss: losses.length > 0 ? totalLossAmount / losses.length : 0,
    consecutiveWins: 0,
    consecutiveLosses: 0,
  }

  return { data: metrics }
}

export async function getEquityCurve(): Promise<{ data?: EquityCurvePoint[]; error?: string }> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Unauthorized' }
  }

  const { data: trades, error } = await supabase
    .from('trades')
    .select('trade_date, net_pnl')
    .eq('user_id', user.id)
    .eq('status', 'closed')
    .not('net_pnl', 'is', null)
    .order('trade_date', { ascending: true })

  if (error) {
    return { error: error.message }
  }

  // Group by date and calculate cumulative P&L
  const equityCurve: EquityCurvePoint[] = []
  let cumulativePnl = 0

  const groupedByDate = trades.reduce((acc, trade) => {
    const date = new Date(trade.trade_date).toISOString().split('T')[0]
    if (!acc[date]) {
      acc[date] = { pnl: 0, count: 0 }
    }
    acc[date].pnl += trade.net_pnl ?? 0
    acc[date].count += 1
    return acc
  }, {} as Record<string, { pnl: number; count: number }>)

  Object.entries(groupedByDate).forEach(([date, { pnl, count }]) => {
    cumulativePnl += pnl
    equityCurve.push({
      date,
      cumulative_pnl: cumulativePnl,
      trade_count: count,
    })
  })

  return { data: equityCurve }
}
