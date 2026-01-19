import axios from "axios";
import dotenv from "dotenv";

// Load environment variables from .env file
dotenv.config();

const API_KEY = process.env.ALPHA_VANTAGE_API_KEY;
const BASE_URL = "https://www.alphavantage.co/query";

// ----------------------------
// Get stock quote (Alpha Vantage)
// ----------------------------
export async function getQuote(symbol) {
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
      price: Number(q["05. price"]),
      change: Number(q["09. change"]),
      changePercent: q["10. change percent"],
      volume: Number(q["06. volume"]),
    };
  } catch (error) {
    console.error("Alpha Vantage quote error:", error.message);

    // -------- MOCK FALLBACK --------
    const price = 100 + Math.random() * 500;
    const change = (Math.random() * 4 - 2).toFixed(2);

    return {
      symbol,
      price: Number(price.toFixed(2)),
      changePercent: `${change}%`,
    };
  }
}

// ----------------------------
// Export searchStocks function
// ----------------------------
export async function searchStocks(query) {
  // Your implementation for searchStocks
  // For example:
  if (!query.trim()) return [];

  // Return mocked data (or fetch from an API if required)
  return [
    { symbol: "AAPL", name: "Apple Inc." },
    { symbol: "GOOG", name: "Alphabet Inc." },
  ];
}
