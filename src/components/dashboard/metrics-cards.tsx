'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  TrendingUp,
  TrendingDown,
  Target,
  DollarSign,
  BarChart3,
  Award,
} from 'lucide-react'
import type { DashboardMetrics } from '@/types'

interface MetricsCardsProps {
  metrics: DashboardMetrics
}

export function MetricsCards({ metrics }: MetricsCardsProps) {
  function formatCurrency(value: number) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(value)
  }

  const cards = [
    {
      title: 'Total P&L',
      value: formatCurrency(metrics.totalPnl),
      description: `${metrics.totalTrades} closed trades`,
      icon: DollarSign,
      trend: metrics.totalPnl >= 0 ? 'up' : 'down',
    },
    {
      title: 'Win Rate',
      value: `${metrics.winRate.toFixed(1)}%`,
      description: `${metrics.totalWins}W - ${metrics.totalLosses}L`,
      icon: Target,
      trend: metrics.winRate >= 50 ? 'up' : 'down',
    },
    {
      title: 'Profit Factor',
      value:
        metrics.profitFactor === Infinity
          ? '∞'
          : metrics.profitFactor.toFixed(2),
      description: 'Gross profit / gross loss',
      icon: BarChart3,
      trend: metrics.profitFactor >= 1 ? 'up' : 'down',
    },
    {
      title: 'Average P&L',
      value: formatCurrency(metrics.averagePnl),
      description: 'Per trade',
      icon: TrendingUp,
      trend: metrics.averagePnl >= 0 ? 'up' : 'down',
    },
    {
      title: 'Largest Win',
      value: formatCurrency(metrics.largestWin),
      description: `Avg win: ${formatCurrency(metrics.averageWin)}`,
      icon: Award,
      trend: 'up',
    },
    {
      title: 'Largest Loss',
      value: formatCurrency(metrics.largestLoss),
      description: `Avg loss: ${formatCurrency(metrics.averageLoss)}`,
      icon: TrendingDown,
      trend: 'down',
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {card.title}
            </CardTitle>
            <card.icon
              className={`h-4 w-4 ${
                card.trend === 'up'
                  ? 'text-green-600 dark:text-green-400'
                  : 'text-red-600 dark:text-red-400'
              }`}
            />
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${
                card.trend === 'up'
                  ? 'text-green-600 dark:text-green-400'
                  : 'text-red-600 dark:text-red-400'
              }`}
            >
              {card.value}
            </div>
            <p className="text-xs text-muted-foreground">{card.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
