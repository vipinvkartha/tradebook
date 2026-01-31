import { Suspense } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { MetricsCards } from '@/components/dashboard/metrics-cards'
import { EquityCurveChart } from '@/components/dashboard/equity-curve-chart'
import { RecentTrades } from '@/components/dashboard/recent-trades'
import {
  getDashboardMetrics,
  getEquityCurve,
  getRecentTrades,
} from '@/actions/trades'

export const metadata = {
  title: 'Dashboard - TradeBook',
  description: 'Your trading journal dashboard',
}

async function DashboardMetrics() {
  const { data: metrics, error } = await getDashboardMetrics()

  if (error || !metrics) {
    return (
      <div className="text-center py-4 text-destructive">
        Error loading metrics
      </div>
    )
  }

  return <MetricsCards metrics={metrics} />
}

async function DashboardEquityCurve() {
  const { data: equityCurve, error } = await getEquityCurve()

  if (error) {
    return (
      <div className="text-center py-4 text-destructive">
        Error loading equity curve
      </div>
    )
  }

  return <EquityCurveChart data={equityCurve ?? []} />
}

async function DashboardRecentTrades() {
  const { data: trades, error } = await getRecentTrades(5)

  if (error) {
    return (
      <div className="text-center py-4 text-destructive">
        Error loading recent trades
      </div>
    )
  }

  return <RecentTrades trades={trades ?? []} />
}

function MetricsSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-32" />
      ))}
    </div>
  )
}

function ChartSkeleton() {
  return <Skeleton className="h-[380px]" />
}

function RecentTradesSkeleton() {
  return <Skeleton className="h-[400px]" />
}

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Track your trading performance and analytics
        </p>
      </div>

      <Suspense fallback={<MetricsSkeleton />}>
        <DashboardMetrics />
      </Suspense>

      <div className="grid gap-6 lg:grid-cols-2">
        <Suspense fallback={<ChartSkeleton />}>
          <DashboardEquityCurve />
        </Suspense>

        <Suspense fallback={<RecentTradesSkeleton />}>
          <DashboardRecentTrades />
        </Suspense>
      </div>
    </div>
  )
}
