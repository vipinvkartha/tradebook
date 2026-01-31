import { TradeForm } from '@/components/trades/trade-form'

export const metadata = {
  title: 'Add Trade - TradeBook',
  description: 'Add a new trade to your journal',
}

export default function NewTradePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Add Trade</h1>
        <p className="text-muted-foreground">
          Record a new trade in your journal
        </p>
      </div>

      <TradeForm mode="create" />
    </div>
  )
}
