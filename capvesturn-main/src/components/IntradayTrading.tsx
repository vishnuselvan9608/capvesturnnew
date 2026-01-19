import React, { useState, useEffect } from "react";
import { useQuery } from "react-query";
import {
  TrendingUp,
  TrendingDown,
  Clock,
  DollarSign,
  AlertCircle,
} from "lucide-react";
import CandlestickChart from "./CandlestickChart";
import { useWallet } from "../context/WalletContext";

const API_BASE = "http://localhost:5000";

/* ================= API ================= */
async function getAssets(exchange: "NSE" | "BSE") {
  const res = await fetch(
    `${API_BASE}/api/markets/assets?exchange=${exchange}&tradeable=true`
  );
  return res.json();
}

async function getQuote(symbol: string) {
  const res = await fetch(`${API_BASE}/api/markets/quote/${symbol}`);
  return res.json();
}

/* ================= TYPES ================= */
interface IntradayPosition {
  symbol: string;
  quantity: number;
  entryPrice: number;
  currentPrice: number;
  pnl: number;
}

/* ================= COMPONENT ================= */
const IntradayTrading = () => {
  const [selectedSymbol, setSelectedSymbol] = useState<string>("RELIANCE.NS");
  const [selectedExchange, setSelectedExchange] = useState<"NSE" | "BSE">("NSE");
  const [searchTerm, setSearchTerm] = useState("");
  const [quantity, setQuantity] = useState("");
  const [positions, setPositions] = useState<IntradayPosition[]>([]);
  const [error, setError] = useState("");

  const { balance, deductForPurchase, addFromSale, loading } = useWallet();

  /* ========== ASSETS ========== */
  const { data: assets = [] } = useQuery(
    ["assets", selectedExchange],
    () => getAssets(selectedExchange)
  );

  const filtered = assets.filter((a: any) =>
    a.symbol.toLowerCase().includes(searchTerm.toLowerCase())
  );

  /* ========== LIVE QUOTE ========== */
  const { data: quoteData } = useQuery(
    ["quote", selectedSymbol],
    () => getQuote(selectedSymbol),
    { refetchInterval: 5000 }
  );

  /* ========== LIVE P&L UPDATE ========== */
  useEffect(() => {
    if (!quoteData?.price) return;
    const price = Number(quoteData.price);
    setPositions((prev) =>
      prev.map((p) =>
        p.symbol === selectedSymbol
          ? {
              ...p,
              currentPrice: price,
              pnl: (price - p.entryPrice) * p.quantity,
            }
          : p
      )
    );
  }, [quoteData, selectedSymbol]);

  /* ========== TRADE HANDLER ========== */
  const handleTrade = async (type: "buy" | "sell") => {
    if (!quoteData?.price || !quantity) {
      setError("Enter quantity");
      return;
    }
    const price = Number(quoteData.price);
    const qty = Number(quantity);
    const total = price * qty;

    if (qty <= 0 || isNaN(qty)) {
      setError("Invalid quantity");
      return;
    }

    /* ===== BUY ===== */
    if (type === "buy") {
      if (total > Number(balance)) {
        setError("Insufficient funds");
        return;
      }
      const ok = await deductForPurchase(total, selectedSymbol);
      if (!ok) return;

      setPositions((prev) => {
        const existing = prev.find((p) => p.symbol === selectedSymbol);
        if (existing) {
          const newQty = existing.quantity + qty;
          return prev.map((p) =>
            p.symbol === selectedSymbol
              ? {
                  ...p,
                  quantity: newQty,
                  entryPrice:
                    (existing.entryPrice * existing.quantity + price * qty) /
                    newQty,
                }
              : p
          );
        }
        return [
          ...prev,
          {
            symbol: selectedSymbol,
            quantity: qty,
            entryPrice: price,
            currentPrice: price,
            pnl: 0,
          },
        ];
      });
    }

    /* ===== SELL ===== */
    if (type === "sell") {
      const pos = positions.find((p) => p.symbol === selectedSymbol);
      if (!pos || pos.quantity < qty) {
        setError("Not enough quantity");
        return;
      }

      await addFromSale(total, selectedSymbol);

      setPositions((prev) =>
        prev
          .map((p) =>
            p.symbol === selectedSymbol
              ? p.quantity - qty > 0
                ? { ...p, quantity: p.quantity - qty }
                : null
              : p
          )
          .filter(Boolean) as IntradayPosition[]
      );
    }

    setQuantity("");
    setError("");
  };

  const selectedPos = positions.find((p) => p.symbol === selectedSymbol);

  /* ========== LOADING GUARD ========== */
  if (loading) {
    return <div className="p-6">Loading wallet...</div>;
  }

  /* ================= RENDER ================= */
  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-50">
      {/* LEFT STOCK LIST */}
      <div className="hidden md:flex w-64 bg-white border-r p-4 flex-col">
        <h2 className="font-semibold mb-3">Stocks</h2>
        <div className="flex gap-2 mb-3">
          {["NSE", "BSE"].map((ex) => (
            <button
              key={ex}
              onClick={() => setSelectedExchange(ex as any)}
              className={`px-3 py-1 rounded ${
                selectedExchange === ex
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200"
              }`}
            >
              {ex}
            </button>
          ))}
        </div>
        <input
          className="border px-3 py-2 rounded mb-3"
          placeholder="Search..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <div className="overflow-y-auto flex-1 divide-y">
          {filtered.map((s: any) => (
            <div
              key={s.symbol}
              onClick={() => setSelectedSymbol(s.symbol)}
              className={`px-3 py-2 cursor-pointer ${
                selectedSymbol === s.symbol
                  ? "bg-blue-100 font-medium"
                  : "hover:bg-gray-100"
              }`}
            >
              {s.symbol}
              <div className="text-xs text-gray-500">{s.name}</div>
            </div>
          ))}
        </div>
      </div>

      {/* MAIN */}
      <div className="flex-1 p-6 overflow-y-auto">
        {/* MOBILE STOCK SELECT */}
        <div className="md:hidden mb-4">
          <select
            value={selectedSymbol}
            onChange={(e) => setSelectedSymbol(e.target.value)}
            className="w-full border px-3 py-2 rounded"
          >
            {filtered.map((s: any) => (
              <option key={s.symbol} value={s.symbol}>
                {s.symbol}
              </option>
            ))}
          </select>
        </div>

        <div className="bg-white rounded-xl shadow p-6 mb-6">
          <div className="flex justify-between">
            <div>
              <h1 className="text-2xl font-bold">{selectedSymbol}</h1>
              <div className="flex gap-2 mt-1">
                <span className="text-3xl font-bold">
                  ₹{quoteData?.price ? Number(quoteData.price).toFixed(2) : "--"}
                </span>
                {quoteData && (
                  <span
                    className={`flex items-center ${
                      Number(quoteData.change) >= 0
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {Number(quoteData.change) >= 0 ? <TrendingUp /> : <TrendingDown />}
                    {quoteData.changePercent}
                  </span>
                )}
              </div>
            </div>
            <div className="flex gap-2 text-gray-500">
              <Clock /> Intraday
            </div>
          </div>

          <div className="h-[400px] mt-4">
            <CandlestickChart
              symbol={selectedSymbol}
              livePrice={quoteData?.price ? Number(quoteData.price) : undefined}
              entryPrice={selectedPos?.entryPrice}
            />
          </div>

          {/* TRADE */}
          <div className="grid grid-cols-2 gap-4 mt-4">
            <input
              type="number"
              className="border px-3 py-2 rounded"
              placeholder="Quantity"
              value={quantity}
              min={1}
              onChange={(e) => setQuantity(e.target.value)}
            />
            <input
              disabled
              className="border px-3 py-2 rounded bg-gray-50"
              value={`₹${
                quoteData && quantity
                  ? (Number(quoteData.price) * Number(quantity)).toFixed(2)
                  : "0.00"
              }`}
            />
          </div>
          {error && (
            <div className="text-red-600 flex items-center gap-2 mt-2">
              <AlertCircle size={16} />
              {error}
            </div>
          )}
          <div className="grid grid-cols-2 gap-4 mt-4">
            <button
              onClick={() => handleTrade("buy")}
              className="bg-blue-600 text-white py-2 rounded"
            >
              Buy
            </button>
            <button
              onClick={() => handleTrade("sell")}
              className="bg-red-600 text-white py-2 rounded"
              disabled={!selectedPos}
            >
              Sell
            </button>
          </div>
        </div>

        {/* POSITIONS + ACCOUNT */}
        <div className="grid grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="font-semibold mb-3">Open Positions</h2>
            {positions.length === 0 && (
              <p className="text-gray-500">No Open Positions</p>
            )}
            {positions.map((p) => (
              <div key={p.symbol} className="border rounded p-3 mb-2">
                <div className="flex justify-between">
                  <b>{p.symbol}</b>
                  <span className={p.pnl >= 0 ? "text-green-600" : "text-red-600"}>
                    ₹{Number(p.pnl || 0).toFixed(2)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="font-semibold mb-3 flex items-center gap-2">
              Account <DollarSign />
            </h2>
            <div className="flex justify-between">
              <span>Balance</span>
              <b>₹{Number(balance || 0).toFixed(2)}</b>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IntradayTrading;
