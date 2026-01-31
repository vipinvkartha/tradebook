'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import { toast } from 'sonner'
import {
  MoreHorizontal,
  Pencil,
  Trash2,
  Eye,
  TrendingUp,
  TrendingDown,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { deleteTrade } from '@/actions/trades'
import type { Trade } from '@/types'

interface TradeTableProps {
  trades: Trade[]
}

export function TradeTable({ trades }: TradeTableProps) {
  const router = useRouter()
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [tradeToDelete, setTradeToDelete] = useState<Trade | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  async function handleDelete() {
    if (!tradeToDelete) return

    setIsDeleting(true)

    const result = await deleteTrade(tradeToDelete.id)

    if (result.error) {
      toast.error(result.error)
    } else {
      toast.success('Trade deleted successfully')
      router.refresh()
    }

    setIsDeleting(false)
    setDeleteDialogOpen(false)
    setTradeToDelete(null)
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

  if (trades.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
        <TrendingUp className="h-12 w-12 mb-4" />
        <p className="text-lg font-medium">No trades found</p>
        <p className="text-sm">Start by adding your first trade</p>
        <Button className="mt-4" onClick={() => router.push('/trades/new')}>
          Add Trade
        </Button>
      </div>
    )
  }

  return (
    <>
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Symbol</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Entry</TableHead>
              <TableHead>Exit</TableHead>
              <TableHead>Qty</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">P&L</TableHead>
              <TableHead className="text-right">%</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {trades.map((trade) => (
              <TableRow
                key={trade.id}
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => router.push(`/trades/${trade.id}`)}
              >
                <TableCell>
                  {format(new Date(trade.trade_date), 'MMM d, yyyy')}
                </TableCell>
                <TableCell className="font-medium">{trade.symbol}</TableCell>
                <TableCell>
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
                </TableCell>
                <TableCell>{formatCurrency(trade.entry_price)}</TableCell>
                <TableCell>{formatCurrency(trade.exit_price)}</TableCell>
                <TableCell>{trade.quantity}</TableCell>
                <TableCell>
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
                </TableCell>
                <TableCell
                  className={`text-right font-medium ${
                    trade.net_pnl !== null
                      ? trade.net_pnl >= 0
                        ? 'text-green-600 dark:text-green-400'
                        : 'text-red-600 dark:text-red-400'
                      : ''
                  }`}
                >
                  {formatCurrency(trade.net_pnl)}
                </TableCell>
                <TableCell
                  className={`text-right ${
                    trade.pnl_percentage !== null
                      ? trade.pnl_percentage >= 0
                        ? 'text-green-600 dark:text-green-400'
                        : 'text-red-600 dark:text-red-400'
                      : ''
                  }`}
                >
                  {formatPercentage(trade.pnl_percentage)}
                </TableCell>
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => router.push(`/trades/${trade.id}`)}
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => router.push(`/trades/${trade.id}/edit`)}
                      >
                        <Pencil className="h-4 w-4 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => {
                          setTradeToDelete(trade)
                          setDeleteDialogOpen(true)
                        }}
                        className="text-destructive"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Trade</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this trade? This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>
          {tradeToDelete && (
            <div className="py-4">
              <p className="text-sm text-muted-foreground">
                <strong>{tradeToDelete.symbol}</strong> -{' '}
                {format(new Date(tradeToDelete.trade_date), 'PPP')}
              </p>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
