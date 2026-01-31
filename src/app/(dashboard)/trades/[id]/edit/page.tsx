import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { TradeForm } from '@/components/trades/trade-form'
import { getTradeById } from '@/actions/trades'

export const metadata = {
  title: 'Edit Trade - TradeBook',
}

interface EditTradePageProps {
  params: Promise<{ id: string }>
}

export default async function EditTradePage({ params }: EditTradePageProps) {
  const { id } = await params
  const { data: trade, error } = await getTradeById(id)

  if (error || !trade) {
    notFound()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href={`/trades/${trade.id}`}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Edit Trade</h1>
          <p className="text-muted-foreground">
            Update trade details for {trade.symbol}
          </p>
        </div>
      </div>

      <TradeForm trade={trade} mode="edit" />
    </div>
  )
}
