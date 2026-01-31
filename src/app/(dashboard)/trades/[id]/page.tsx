import { notFound } from 'next/navigation'
import Link from 'next/link'
import { format } from 'date-fns'
import {
  ArrowLeft,
  Pencil,
  TrendingUp,
  TrendingDown,
  Calendar,
  DollarSign,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { getTradeById } from '@/actions/trades'

export const metadata = {
  title: 'Trade Details - TradeBook',
}

interface TradeDetailPageProps {
  params: Promise<{ id: string }>
}

export default async function TradeDetailPage({ params }: TradeDetailPageProps) {
  const { id } = await params
  const { data: trade, error } = await getTradeById(id)

  if (error || !trade) {
    notFound()
  }

  function formatCurrency(value: number | null) {
    if (value === null) return '-'
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(value)
  }

  function formatPercentage(value: number | null) {
    if (value === null) return '-'
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`
  }

  const isWin = trade.net_pnl !== null && trade.net_pnl > 0
  const isLoss = trade.net_pnl !== null && trade.net_pnl < 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/trades">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold">{trade.symbol}</h1>
              <Badge
                variant={trade.trade_type === 'long' ? 'default' : 'secondary'}
              >
                {trade.trade_type === 'long' ? (
                  <TrendingUp className="h-3 w-3 mr-1" />
                ) : (
                  <TrendingDown className="h-3 w-3 mr-1" />
                )}
                {trade.trade_type}
              </Badge>
              <Badge
                variant={
                  trade.status === 'closed'
                    ? 'default'
                    : trade.status === 'open'
                    ? 'outline'
                    : 'secondary'
                }
              >
                {trade.status}
              </Badge>
            </div>
            <p className="text-muted-foreground flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              {format(new Date(trade.trade_date), 'PPPP')}
            </p>
          </div>
        </div>
        <Button asChild>
          <Link href={`/trades/${trade.id}/edit`}>
            <Pencil className="h-4 w-4 mr-2" />
            Edit Trade
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Net P&L
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${
                isWin
                  ? 'text-green-600 dark:text-green-400'
                  : isLoss
                  ? 'text-red-600 dark:text-red-400'
                  : ''
              }`}
            >
              {formatCurrency(trade.net_pnl)}
            </div>
            <p
              className={`text-sm ${
                isWin
                  ? 'text-green-600 dark:text-green-400'
                  : isLoss
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-muted-foreground'
              }`}
            >
              {formatPercentage(trade.pnl_percentage)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Entry / Exit
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(trade.entry_price)}
            </div>
            <p className="text-sm text-muted-foreground">
              Exit: {formatCurrency(trade.exit_price)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Position Size
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{trade.quantity}</div>
            <p className="text-sm text-muted-foreground">
              Commission: {formatCurrency(trade.commission)}
            </p>
          </CardContent>
        </Card>
      </div>

      {trade.tags && trade.tags.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Tags</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {trade.tags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {trade.entry_reason && (
          <Card>
            <CardHeader>
              <CardTitle>Entry Reason</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap">{trade.entry_reason}</p>
            </CardContent>
          </Card>
        )}

        {trade.exit_reason && (
          <Card>
            <CardHeader>
              <CardTitle>Exit Reason</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap">{trade.exit_reason}</p>
            </CardContent>
          </Card>
        )}

        {trade.emotions && (
          <Card>
            <CardHeader>
              <CardTitle>Emotions</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap">{trade.emotions}</p>
            </CardContent>
          </Card>
        )}

        {trade.lessons_learned && (
          <Card>
            <CardHeader>
              <CardTitle>Lessons Learned</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap">{trade.lessons_learned}</p>
            </CardContent>
          </Card>
        )}
      </div>

      {trade.notes && (
        <Card>
          <CardHeader>
            <CardTitle>Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap">{trade.notes}</p>
          </CardContent>
        </Card>
      )}

      {trade.screenshots && trade.screenshots.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Screenshots</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {trade.screenshots.map((screenshot) => (
                <a
                  key={screenshot.id}
                  href={screenshot.image_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block aspect-video rounded-lg overflow-hidden border hover:border-primary transition-colors"
                >
                  <img
                    src={screenshot.image_url}
                    alt={screenshot.caption ?? 'Trade screenshot'}
                    className="w-full h-full object-cover"
                  />
                </a>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
