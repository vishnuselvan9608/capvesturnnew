import { getQuote, searchStocks } from "../services/marketData.js";

// ----------------------------
// Fetch tradable assets (static list)
// ----------------------------
export const getAssets = async (req, res) => {
  try {
    const assets = [
      { symbol: "RELIANCE.NS", name: "Reliance Industries" },
      { symbol: "TCS.NS", name: "Tata Consultancy Services" },
    ];

    res.json(assets);
  } catch (error) {
    console.error("Error fetching assets:", error);
    res.status(500).json({ message: "Failed to fetch assets" });
  }
};

// ----------------------------
// Search assets
// ----------------------------
export const searchAssets = async (req, res) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({ message: "Query required" });
    }

    const results = await searchStocks(query);
    res.json(results);
  } catch (error) {
    console.error("Error searching assets:", error);
    res.status(500).json({ message: "Failed to search assets" });
  }
};

// ----------------------------
// Fetch market quote (Alpha Vantage)
// ----------------------------
export const getMarketQuote = async (req, res) => {
  try {
    const { symbol } = req.params;

    if (!symbol) {
      return res.status(400).json({ message: "Symbol required" });
    }

    const quote = await getQuote(symbol);
    res.json(quote);
  } catch (error) {
    console.error("Quote fetch error:", error);
    res.status(500).json({ message: "Failed to fetch quote" });
  }
};
