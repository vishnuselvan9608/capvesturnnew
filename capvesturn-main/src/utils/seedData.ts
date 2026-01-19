// src/services/seedAssets.ts

export interface Asset {
  symbol: string;
  name: string;
  asset_type: 'stock' | 'etf' | 'mutual_fund' | 'crypto';
  exchange: string;
  sector: string;
  is_active: boolean;
  lot_size: number;
}

// Sample assets
export const sampleAssets: Asset[] = [
  { symbol: 'RELIANCE.NS', name: 'Reliance Industries Ltd', asset_type: 'stock', exchange: 'NSE', sector: 'Energy', is_active: true, lot_size: 1 },
  { symbol: 'TCS.NS', name: 'Tata Consultancy Services Ltd', asset_type: 'stock', exchange: 'NSE', sector: 'Technology', is_active: true, lot_size: 1 },
  { symbol: 'HDFCBANK.NS', name: 'HDFC Bank Ltd', asset_type: 'stock', exchange: 'NSE', sector: 'Financial Services', is_active: true, lot_size: 1 },
  { symbol: 'INFY.NS', name: 'Infosys Ltd', asset_type: 'stock', exchange: 'NSE', sector: 'Technology', is_active: true, lot_size: 1 },
  { symbol: 'ICICIBANK.NS', name: 'ICICI Bank Ltd', asset_type: 'stock', exchange: 'NSE', sector: 'Financial Services', is_active: true, lot_size: 1 },
  { symbol: 'BHARTIARTL.NS', name: 'Bharti Airtel Ltd', asset_type: 'stock', exchange: 'NSE', sector: 'Telecommunication', is_active: true, lot_size: 1 },
  { symbol: 'HINDUNILVR.NS', name: 'Hindustan Unilever Ltd', asset_type: 'stock', exchange: 'NSE', sector: 'Consumer Goods', is_active: true, lot_size: 1 },
  { symbol: 'ITC.NS', name: 'ITC Ltd', asset_type: 'stock', exchange: 'NSE', sector: 'Consumer Goods', is_active: true, lot_size: 1 },
  { symbol: 'KOTAKBANK.NS', name: 'Kotak Mahindra Bank Ltd', asset_type: 'stock', exchange: 'NSE', sector: 'Financial Services', is_active: true, lot_size: 1 },
  { symbol: 'LT.NS', name: 'Larsen & Toubro Ltd', asset_type: 'stock', exchange: 'NSE', sector: 'Construction', is_active: true, lot_size: 1 },
];

// In-memory store for seeded assets
const assetStore: Asset[] = [];

// Mock seed function
export async function seedAssets(): Promise<number> {
  const existingSymbols = new Set(assetStore.map(a => a.symbol));
  const newAssets = sampleAssets.filter(a => !existingSymbols.has(a.symbol));

  assetStore.push(...newAssets);

  if (newAssets.length > 0) {
    console.log(`Seeded ${newAssets.length} new assets`);
  } else {
    console.log('All assets already exist');
  }

  return newAssets.length;
}

// Optional: function to get all assets
export function getAllAssets(): Asset[] {
  return [...assetStore];
}
