# Trading Journal Web App - Requirements Document

## Project Overview
A web-based trading journal application to track, analyze, and improve trading performance over time.

## Tech Stack
- **Frontend**: Next.js or React + Vite
- **Backend**: Supabase (PostgreSQL database, Authentication, Storage)
- **Deployment**: Vercel (frontend) + Supabase (backend)

---

## Core Features

### 1. Trade Entry & Management

#### Trade Recording
- **Quick Trade Entry Form** with the following fields:
  - Date and time of trade
  - Ticker/Symbol (stock, crypto, forex, etc.)
  - Trade type (Long/Short)
  - Entry price
  - Exit price
  - Quantity/Position size
  - Trade status (Open/Closed/Partial)
  - Profit/Loss (auto-calculated)
  - Profit/Loss percentage (auto-calculated)
  - Commission/Fees
  - Net Profit/Loss (after fees)

#### Trade Context & Psychology
- **Trade Description** field (rich text editor)
  - Reason for entry (setup, strategy used)
  - Market conditions
  - Thoughts and emotions during the trade
  - Lessons learned
  - Tags/labels for categorization

#### Screenshot Management
- **Image Upload** functionality
  - Support for multiple screenshots per trade
  - Chart screenshots (entry, exit, analysis)
  - Drag-and-drop upload
  - Image preview and gallery view
  - Ability to annotate or add captions to images
  - Store images in Supabase Storage

### 2. Trading Strategies & Setups
- **Pre-defined Strategy Library**
  - Ability to create and save trading strategies
  - Link trades to specific strategies
  - Track performance per strategy
  - Common setups: Breakout, Reversal, Trend Following, etc.

### 3. Dashboard & Analytics

#### Performance Metrics
- **Overall Statistics**:
  - Total trades
  - Win rate (%)
  - Average win vs average loss
  - Profit factor
  - Expectancy
  - Total P&L
  - Best/Worst trade
  - Longest winning/losing streak
  - Risk-reward ratio average

#### Visualizations
- **Charts & Graphs**:
  - Equity curve (cumulative P&L over time)
  - Win/loss distribution
  - Performance by day of week
  - Performance by time of day
  - Performance by symbol/market
  - Performance by strategy
  - Monthly/weekly performance heatmap
  - Risk vs reward scatter plot

### 4. Calendar View
- **Trading Calendar**
  - Visual calendar showing trading days
  - Color-coded by P&L (green/red)
  - Click on date to see trades for that day
  - Monthly overview of trading activity

### 5. Trade List & Filtering
- **Searchable Trade Table**
  - Sort by any column (date, symbol, P&L, etc.)
  - Filter by:
    - Date range
    - Symbol
    - Strategy
    - Trade type (long/short)
    - Status (open/closed)
    - Win/loss
    - Tags
  - Export to CSV/Excel
  - Bulk actions (delete, tag multiple trades)

### 6. Journal Entries
- **Daily Trading Journal**
  - Separate from individual trades
  - Daily notes and reflections
  - Pre-market analysis
  - Post-market review
  - Mood tracking
  - Market conditions
  - Goals for the day

### 7. Goals & Rules Management
- **Trading Plan Section**
  - Define trading rules and checklist
  - Set daily/weekly/monthly goals
  - Track goal progress
  - Risk management rules
  - Pre-trade checklist
  - Post-trade review checklist

### 8. Reports & Reviews
- **Automated Reports**
  - Weekly performance summary
  - Monthly performance report
  - Quarterly review
  - Identify patterns (best/worst performing days, times, strategies)
  - Mistake tracking and analysis

---

## Database Schema (Supabase)

### Tables

#### `users`
- `id` (UUID, Primary Key)
- `email` (String)
- `created_at` (Timestamp)
- `updated_at` (Timestamp)

#### `trades`
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key → users)
- `trade_date` (Timestamp)
- `symbol` (String)
- `trade_type` (Enum: 'long' | 'short')
- `entry_price` (Decimal)
- `exit_price` (Decimal, nullable)
- `quantity` (Decimal)
- `status` (Enum: 'open' | 'closed' | 'partial')
- `commission` (Decimal, default: 0)
- `pnl` (Decimal, computed)
- `pnl_percentage` (Decimal, computed)
- `net_pnl` (Decimal, computed)
- `strategy_id` (UUID, Foreign Key → strategies, nullable)
- `notes` (Text)
- `entry_reason` (Text)
- `exit_reason` (Text, nullable)
- `emotions` (Text)
- `lessons_learned` (Text)
- `tags` (Array of Strings)
- `created_at` (Timestamp)
- `updated_at` (Timestamp)

#### `trade_screenshots`
- `id` (UUID, Primary Key)
- `trade_id` (UUID, Foreign Key → trades)
- `image_url` (String)
- `caption` (String, nullable)
- `order` (Integer)
- `created_at` (Timestamp)

#### `strategies`
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key → users)
- `name` (String)
- `description` (Text)
- `rules` (Text)
- `created_at` (Timestamp)
- `updated_at` (Timestamp)

#### `journal_entries`
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key → users)
- `entry_date` (Date)
- `pre_market_analysis` (Text)
- `post_market_review` (Text)
- `mood` (String)
- `market_conditions` (Text)
- `goals` (Text)
- `notes` (Text)
- `created_at` (Timestamp)
- `updated_at` (Timestamp)

#### `goals`
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key → users)
- `type` (Enum: 'daily' | 'weekly' | 'monthly' | 'yearly')
- `description` (Text)
- `target_value` (Decimal, nullable)
- `current_value` (Decimal, nullable)
- `start_date` (Date)
- `end_date` (Date)
- `status` (Enum: 'active' | 'completed' | 'failed')
- `created_at` (Timestamp)

#### `trading_rules`
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key → users)
- `rule_text` (Text)
- `category` (String)
- `is_active` (Boolean)
- `created_at` (Timestamp)

---

## UI/UX Requirements

### Design Principles
- Clean, modern, and professional interface
- Dark mode support (important for traders)
- Responsive design (mobile, tablet, desktop)
- Fast loading and smooth interactions
- Data visualization emphasis

### Key Pages/Routes

1. **Dashboard** (`/`)
   - Overview of key metrics
   - Quick add trade button
   - Recent trades list
   - Equity curve chart
   - Performance summary cards

2. **Trade List** (`/trades`)
   - Filterable and sortable table
   - Quick actions (view, edit, delete)
   - Bulk operations

3. **Add/Edit Trade** (`/trades/new`, `/trades/[id]/edit`)
   - Clean form layout
   - Screenshot upload area
   - Auto-save drafts

4. **Trade Detail** (`/trades/[id]`)
   - Full trade information
   - Screenshot gallery
   - Related trades (same symbol, same strategy)
   - Performance metrics for this trade

5. **Analytics** (`/analytics`)
   - Comprehensive charts and visualizations
   - Custom date range selection
   - Performance breakdowns

6. **Journal** (`/journal`)
   - Calendar view
   - Daily entries list
   - Quick daily entry form

7. **Strategies** (`/strategies`)
   - List of all strategies
   - Performance per strategy
   - Add/edit strategies

8. **Goals & Rules** (`/goals`)
   - Trading rules checklist
   - Goals progress tracking
   - Add/edit goals and rules

9. **Reports** (`/reports`)
   - Weekly/monthly/quarterly reports
   - Pattern analysis
   - Exportable reports

10. **Settings** (`/settings`)
    - User profile
    - Preferences (currency, timezone, default strategy)
    - Data export/import
    - Account management

---

## Technical Requirements

### Authentication (Supabase Auth)
- Email/password authentication
- Social login (Google, GitHub optional)
- Password reset functionality
- Protected routes (redirect to login if not authenticated)

### File Storage (Supabase Storage)
- Screenshot upload to Supabase Storage buckets
- Image optimization and compression
- Secure file access (RLS policies)
- Maximum file size limits (e.g., 5MB per image)

### Data Security
- Row Level Security (RLS) policies in Supabase
- Users can only access their own data
- Secure API endpoints
- Environment variables for sensitive data

### Performance Optimization
- Lazy loading for images
- Pagination for trade lists
- Efficient database queries (indexes on frequently queried columns)
- Caching strategy for dashboard metrics

### Error Handling
- Form validation with helpful error messages
- Global error boundary
- Toast notifications for success/error states
- Offline detection and graceful degradation

---

## Advanced Features (Future Enhancements)

### Phase 2 Features
- **Multiple Accounts**: Track multiple trading accounts separately
- **Broker Integration**: Import trades from brokers via API (Interactive Brokers, TD Ameritrade, etc.)
- **Backtesting Integration**: Link to backtesting results
- **AI Insights**: Pattern recognition and trade suggestions based on historical data
- **Social Features**: Share anonymous trade statistics, learn from community
- **Mobile App**: Native iOS/Android app
- **Alerts & Notifications**: Goal achievement, rule violations, daily reminders
- **Advanced Risk Management**: Position sizing calculator, risk/reward calculator
- **Paper Trading Mode**: Practice mode with virtual money
- **Trade Playbook**: Save and replay successful trade setups
- **Correlation Analysis**: Track correlations between different symbols/strategies
- **Tax Reports**: Generate tax reports for capital gains

---

## Development Phases

### Phase 1: MVP (Minimum Viable Product)
- User authentication
- Basic trade CRUD (Create, Read, Update, Delete)
- Screenshot upload
- Simple dashboard with basic metrics
- Trade list with filtering
- Basic analytics (win rate, total P&L, equity curve)

### Phase 2: Core Features
- Advanced analytics and charts
- Journal entries
- Strategies management
- Goals and rules
- Calendar view
- Export functionality

### Phase 3: Enhancement
- Reports generation
- Advanced filtering and search
- Mobile responsiveness refinement
- Performance optimization
- Data import/export

### Phase 4: Advanced Features
- Broker integration
- AI insights
- Social features
- Mobile app development

---

## Success Metrics
- User retention (daily/weekly active users)
- Number of trades logged per user
- Feature usage analytics
- User feedback and satisfaction
- Performance improvements reported by users

---

## Notes for Implementation

### Supabase Setup
1. Create a new Supabase project
2. Set up authentication providers
3. Create database tables with RLS policies
4. Set up storage buckets for screenshots
5. Configure storage policies for secure access

### Frontend Setup (Next.js recommended)
1. Initialize Next.js project with TypeScript
2. Install Supabase client library
3. Set up environment variables
4. Configure authentication flow
5. Create layout and navigation structure
6. Implement protected routes

### Recommended Libraries
- **UI Components**: shadcn/ui, Tailwind CSS, Radix UI
- **Forms**: React Hook Form + Zod validation
- **Charts**: Recharts, Chart.js, or Apache ECharts
- **Rich Text**: Tiptap or Slate
- **Date Handling**: date-fns or Day.js
- **Tables**: TanStack Table (React Table)
- **State Management**: Zustand or React Context
- **File Upload**: react-dropzone

### Best Practices
- Use TypeScript for type safety
- Implement proper error boundaries
- Write clean, modular, reusable components
- Follow Next.js/React best practices
- Optimize images (Next.js Image component)
- Use server-side rendering where appropriate
- Implement proper loading states
- Add comprehensive form validation
- Write clean database queries
- Keep components small and focused

---

## Conclusion
This trading journal will help traders systematically track, analyze, and improve their trading performance through detailed record-keeping, visual analytics, and reflective journaling. The combination of Next.js and Supabase provides a powerful, scalable foundation for building this application.
