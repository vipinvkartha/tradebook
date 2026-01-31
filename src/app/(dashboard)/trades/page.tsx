import { Suspense } from 'react'
import Link from 'next/link'
import { PlusCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { TradeFilters } from '@/components/trades/trade-filters'
import { TradeTable } from '@/components/trades/trade-table'
import { getTrades } from '@/actions/trades'

export const metadata = {
  title: 'Trades - TradeBook',
  description: 'View and manage your trades',
}

interface TradesPageProps {
  searchParams: Promise<{
    symbol?: string
    status?: string
    result?: string
    trade_type?: string
    startDate?: string
    endDate?: string
  }>
}

async function TradesList({
  searchParams,
}: {
  searchParams: TradesPageProps['searchParams']
}) {
  const params = await searchParams

  const filters = {
    symbol: params.symbol,
    status: params.status,
    result: params.result,
    trade_type: params.trade_type,
    startDate: params.startDate ? new Date(params.startDate) : undefined,
    endDate: params.endDate ? new Date(params.endDate) : undefined,
  }

  const { data: trades, error } = await getTrades(filters)

  if (error) {
    return (
      <div className="text-center py-12 text-destructive">
        Error loading trades: {error}
      </div>
    )
  }

  return <TradeTable trades={trades ?? []} />
}

function TradesListSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton key={i} className="h-16 w-full" />
      ))}
    </div>
  )
}

export default async function TradesPage({ searchParams }: TradesPageProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Trades</h1>
          <p className="text-muted-foreground">
            View and manage your trading journal
          </p>
        </div>
        <Button asChild>
          <Link href="/trades/new">
            <PlusCircle className="h-4 w-4 mr-2" />
            Add Trade
          </Link>
        </Button>
      </div>

      <TradeFilters />

      <Suspense fallback={<TradesListSkeleton />}>
        <TradesList searchParams={searchParams} />
      </Suspense>
    </div>
  )
}
