import axios from "axios";

// Access the API key using import.meta.env for Vite
const API_KEY = import.meta.env.VITE_ALPHA_VANTAGE_API_KEY;
const BASE_URL = "https://www.alphavantage.co/query";

// ----------------------------
// Interfaces
// ----------------------------
export interface StockQuote {
  symbol: string;
  price: string;
  change: string;
  changePercent: string;
  volume: string;
  name?: string;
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

// ----------------------------
// FALLBACK DATA
// ----------------------------
const fallbackData: Record<string, StockQuote> = {
  "RELIANCE.NS": {
    symbol: "RELIANCE.NS",
    price: "2890.45",
    change: "34.20",
    changePercent: "1.18%",
    volume: "2145678",
    name: "Reliance Industries",
  },
  "TCS.NS": {
    symbol: "TCS.NS",
    price: "3756.80",
    change: "-23.45",
    changePercent: "-0.62%",
    volume: "1234567",
    name: "Tata Consultancy Services",
  },
};

// Auto-generate BSE symbols
Object.entries(fallbackData).forEach(([key, value]) => {
  if (key.endsWith(".NS")) {
    fallbackData[key.replace(".NS", ".BO")] = {
      ...value,
      symbol: key.replace(".NS", ".BO"),
    };
  }
});

// ----------------------------
// GET QUOTE
// ----------------------------
export async function getQuote(symbol: string): Promise<StockQuote> {
  try {
    const response = await axios.get(BASE_URL, {
      params: {
        function: "GLOBAL_QUOTE",
        symbol,
        apikey: API_KEY,
      },
    });

    const q = response.data["Global Quote"];
    if (!q) throw new Error("No quote");

    return {
      symbol: q["01. symbol"],
      price: q["05. price"],
      change: q["09. change"],
      changePercent: q["10. change percent"],
      volume: q["06. volume"],
    };
  } catch {
    if (fallbackData[symbol]) return fallbackData[symbol];
    throw new Error("Quote fetch failed");
  }
}

// ----------------------------
// SEARCH (FALLBACK ONLY)
// Alpha Vantage has no symbol search for India
// ----------------------------
export async function searchStocks(query: string): Promise<SearchResult[]> {
  if (!query.trim()) return [];

  const q = query.toLowerCase();

  return Object.entries(fallbackData)
    .filter(
      ([symbol, data]) =>
        symbol.toLowerCase().includes(q) ||
        data.name?.toLowerCase().includes(q)
    )
    .map(([symbol, data]) => ({
      symbol,
      name: data.name || symbol,
      type: "Equity",
      region: "India",
    }));
}

// ----------------------------
// INTRADAY DATA (5min)
// ----------------------------
export async function getIntradayData(
  symbol: string
): Promise<CandleData[]> {
  try {
    const response = await axios.get(BASE_URL, {
      params: {
        function: "TIME_SERIES_INTRADAY",
        symbol,
        interval: "5min",
        outputsize: "compact",
        apikey: API_KEY,
      },
    });

    const series = response.data["Time Series (5min)"];
    if (!series) throw new Error("No data");

    return Object.entries(series)
      .map(([time, d]: any) => ({
        time: new Date(time).getTime() / 1000,
        open: +d["1. open"],
        high: +d["2. high"],
        low: +d["3. low"],
        close: +d["4. close"],
      }))
      .reverse();
  } catch {
    // -------- MOCK DATA --------
    const mock: CandleData[] = [];
    const base = parseFloat(fallbackData[symbol]?.price || "100");
    const now = Date.now();

    for (let i = 288; i > 0; i--) {
      const rand = () => (Math.random() - 0.5) * 2;
      const open = base + rand();
      const close = base + rand();

      mock.push({
        time: (now - i * 5 * 60 * 1000) / 1000,
        open,
        high: Math.max(open, close) + Math.abs(rand()),
        low: Math.min(open, close) - Math.abs(rand()),
        close,
      });
    }

    return mock;
  }
}
