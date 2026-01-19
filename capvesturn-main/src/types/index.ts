export interface User {
  id: string;
  email: string;
  created_at?: string;
}

export interface StockQuote {
  symbol: string;
  price: string;
  change: string;
  changePercent: string;
  volume: string;
  name?: string;
}

export interface Transaction {
  id: string;
  type: 'credit' | 'debit';
  amount: number;
  description: string;
  date: string;
  status: 'completed' | 'processing';
  created_at?: string;
}

export interface SearchResult {
  symbol: string;
  name: string;
  type: string;
  region: string;
}

export interface CandleData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface Asset {
  id: string;
  symbol: string;
  name: string;
  asset_type: 'stock' | 'etf' | 'mutual_fund' | 'crypto';
  exchange: string;
  sector: string;
  is_active: boolean;
  lot_size: number;
  metadata?: any;
  created_at?: string;
  updated_at?: string;
}

export interface Wallet {
  id: string;
  user_id: string;
  balance: number;
  locked_balance: number;
  currency: string;
  created_at?: string;
  updated_at?: string;
}

export interface WalletTransaction {
  id: string;
  wallet_id: string;
  user_id: string;
  type: 'deposit' | 'withdrawal' | 'trade_buy' | 'trade_sell' | 'fee' | 'tax';
  amount: number;
  balance_after: number;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  description: string;
  reference_id?: string;
  metadata?: any;
  created_at?: string;
}

export interface Order {
  id: string;
  user_id: string;
  asset_id: string;
  order_type: 'market' | 'limit' | 'stop_loss';
  side: 'buy' | 'sell';
  quantity: number;
  price?: number;
  trigger_price?: number;
  status: 'pending' | 'submitted' | 'filled' | 'partial' | 'cancelled' | 'rejected';
  filled_quantity: number;
  average_price?: number;
  created_at?: string;
  updated_at?: string;
  asset?: Asset;
}

export interface Trade {
  id: string;
  order_id: string;
  user_id: string;
  asset_id: string;
  side: 'buy' | 'sell';
  quantity: number;
  price: number;
  total_amount: number;
  brokerage: number;
  taxes: number;
  net_amount: number;
  executed_at?: string;
}

export interface Holding {
  id: string;
  user_id: string;
  asset_id: string;
  quantity: number;
  average_price: number;
  invested_amount: number;
  current_price?: number;
  current_value?: number;
  unrealized_pnl?: number;
  unrealized_pnl_percent?: number;
  realized_pnl: number;
  created_at?: string;
  last_updated_at?: string;
  asset?: Asset;
}

export interface Watchlist {
  id: string;
  user_id: string;
  name: string;
  is_default: boolean;
  created_at?: string;
}

export interface WatchlistItem {
  id: string;
  watchlist_id: string;
  asset_id: string;
  user_id: string;
  sort_order?: number;
  added_at?: string;
  asset?: Asset;
}