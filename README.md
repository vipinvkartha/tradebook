# TradeBook - Trading Journal

A web-based trading journal built with Next.js and Supabase to help traders track, analyze, and improve their trading performance.

## Features

- **Authentication**: Secure sign up, login, and password reset
- **Trade Management**: Full CRUD operations for trades
- **Screenshot Upload**: Attach chart screenshots to trades
- **Dashboard**: Visual analytics with metrics and equity curve
- **Filtering**: Search and filter trades by date, symbol, status, and result
- **Notes & Analysis**: Track entry/exit reasons, emotions, and lessons learned

## Tech Stack

- **Framework**: Next.js 14 (App Router) + TypeScript
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **UI**: shadcn/ui + Tailwind CSS
- **Forms**: React Hook Form + Zod
- **Charts**: Recharts
- **File Upload**: react-dropzone

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- A Supabase account

### 1. Clone and Install

```bash
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Run the SQL schema in `supabase/schema.sql` in the SQL Editor
3. Create a storage bucket named `trade-screenshots` (private)
4. Run the storage policies in `supabase/storage-policies.sql`

### 3. Configure Environment

Copy the example environment file and add your Supabase credentials:

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Project Structure

```
src/
├── app/
│   ├── (auth)/              # Auth pages (login, signup, forgot-password)
│   ├── (dashboard)/         # Protected pages (/, /trades, /trades/[id])
│   └── auth/callback/       # Auth callback handler
├── components/
│   ├── ui/                  # shadcn/ui components
│   ├── auth/                # Login/signup forms
│   ├── dashboard/           # Metrics, charts, recent trades
│   ├── trades/              # Trade form, table, filters
│   └── layout/              # Sidebar, header
├── lib/
│   ├── supabase/            # Supabase clients
│   └── validations/         # Zod schemas
├── actions/                 # Server actions
├── types/                   # TypeScript types
└── middleware.ts            # Auth protection
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Routes

| Route | Description |
|-------|-------------|
| `/login` | Login page |
| `/signup` | Registration page |
| `/forgot-password` | Password reset |
| `/` | Dashboard with metrics & charts |
| `/trades` | Trade list with filters |
| `/trades/new` | Add new trade |
| `/trades/[id]` | Trade detail view |
| `/trades/[id]/edit` | Edit trade |

## License

MIT
