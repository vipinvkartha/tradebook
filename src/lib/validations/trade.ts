import { z } from 'zod'

export const tradeFormSchema = z.object({
  trade_date: z.date({ message: 'Trade date is required' }),
  symbol: z
    .string()
    .min(1, 'Symbol is required')
    .max(20, 'Symbol must be 20 characters or less')
    .transform((val) => val.toUpperCase()),
  trade_type: z.enum(['long', 'short'], { message: 'Trade type is required' }),
  entry_price: z
    .number({ message: 'Entry price must be a number' })
    .positive('Entry price must be positive'),
  exit_price: z
    .number({ message: 'Exit price must be a number' })
    .positive('Exit price must be positive')
    .optional()
    .nullable(),
  quantity: z
    .number({ message: 'Quantity must be a number' })
    .positive('Quantity must be positive'),
  status: z.enum(['open', 'closed', 'partial'], { message: 'Status is required' }),
  commission: z
    .number({ message: 'Commission must be a number' })
    .min(0, 'Commission cannot be negative'),
  notes: z.string().optional().nullable(),
  entry_reason: z.string().optional().nullable(),
  exit_reason: z.string().optional().nullable(),
  emotions: z.string().optional().nullable(),
  lessons_learned: z.string().optional().nullable(),
  tags: z.array(z.string()).optional().nullable(),
})

export type TradeFormValues = z.infer<typeof tradeFormSchema>

// Schema for filtering trades
export const tradeFilterSchema = z.object({
  startDate: z.date().optional().nullable(),
  endDate: z.date().optional().nullable(),
  symbol: z.string().optional(),
  status: z.enum(['all', 'open', 'closed', 'partial']).optional(),
  result: z.enum(['all', 'win', 'loss']).optional(),
  trade_type: z.enum(['all', 'long', 'short']).optional(),
})

export type TradeFilterValues = z.infer<typeof tradeFilterSchema>
