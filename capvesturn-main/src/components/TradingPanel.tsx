// ========================
// TradingPanel.tsx
// ========================
import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { TrendingUp, TrendingDown, DollarSign } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useWallet } from "../context/WalletContext";
import type { Asset, StockQuote } from "../types";

interface TradingPanelProps {
  asset: Asset;
  onClose?: () => void;
}

const TradingPanel: React.FC<TradingPanelProps> = ({ asset, onClose }) => {
  const { user } = useAuth();
  const { balance = 0, deductForPurchase, addFromSale } = useWallet();
  const queryClient = useQueryClient();

  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [quantity, setQuantity] = useState("");
  const [limitPrice, setLimitPrice] = useState("");
  const [error, setError] = useState("");

  // ===== Mock stock quote (replace with API call if needed) =====
  const { data: quote } = useQuery<StockQuote>(
    ["quote", asset.symbol],
    async () => ({
      symbol: asset.symbol,
      price: (Math.random() * 1000 + 50).toFixed(2),
      change: ((Math.random() - 0.5) * 10).toFixed(2),
      changePercent: ((Math.random() - 0.5) * 2).toFixed(2),
      volume: (Math.floor(Math.random() * 10000) + 1000).toString(),
    }),
    { refetchInterval: 5000 }
  );

  const currentPrice = quote ? parseFloat(quote.price) || 0 : 0;
  const qty = parseInt(quantity) || 0;
  const price = limitPrice ? parseFloat(limitPrice) || currentPrice : currentPrice;
  const change = quote ? parseFloat(quote.changePercent) || 0 : 0;
  const isPositive = change >= 0;

  // ===== Place Trade Mutation =====
  const placeTradeMutation = useMutation(
    async () => {
      if (!user) throw new Error("User not logged in");
      if (!quote || qty <= 0) throw new Error("Invalid quantity");

      const totalAmount = qty * price;

      if (side === "buy") {
        if (totalAmount > balance) throw new Error("Insufficient balance");
        const success = await deductForPurchase(totalAmount, asset.symbol);
        if (!success) throw new Error("Failed to deduct from wallet");
      } else {
        await addFromSale(totalAmount, asset.symbol);
      }

      return { success: true };
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["holdings"]);
        setQuantity("");
        setLimitPrice("");
        setError("");
        onClose?.();
      },
      onError: (err: any) => setError(err?.message ?? "An error occurred"),
    }
  );

  const formattedBalance = Number(balance ?? 0).toFixed(2);  // Ensure balance is a number before calling toFixed


  return (
    <div className="bg-white rounded-xl shadow-lg p-6 max-w-2xl w-full overflow-y-auto max-h-[80vh]">
      <div className="mb-6">
        <h2 className="text-2xl font-bold">{asset.name}</h2>
        <div className="flex items-center space-x-4 mt-2">
          <span className="text-gray-500">{asset.symbol}</span>
          <span className="text-2xl font-semibold">₹{currentPrice.toFixed(2)}</span>
          <div className="flex items-center space-x-1">
            {isPositive ? (
              <TrendingUp className="h-4 w-4 text-green-500" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-500" />
            )}
            <span className={`text-sm ${isPositive ? "text-green-600" : "text-red-600"}`}>
              {change.toFixed(2)}%
            </span>
          </div>
        </div>
      </div>

      {/* Buy/Sell Toggle */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <button
          onClick={() => setSide("buy")}
          className={`py-3 rounded-lg font-medium transition-colors ${
            side === "buy"
              ? "bg-green-600 text-white"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
        >
          Buy
        </button>
        <button
          onClick={() => setSide("sell")}
          className={`py-3 rounded-lg font-medium transition-colors ${
            side === "sell"
              ? "bg-red-600 text-white"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
        >
          Sell
        </button>
      </div>

      {/* Quantity & Limit Price */}
      <div className="space-y-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Quantity</label>
          <input
            type="number"
            min={1}
            value={quantity}
            onChange={(e) => {
              setQuantity(e.target.value);
              setError("");
            }}
            placeholder="Enter quantity"
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Limit Price (optional)</label>
          <input
            type="number"
            min={0}
            step={0.05}
            value={limitPrice}
            onChange={(e) => {
              setLimitPrice(e.target.value);
              setError("");
            }}
            placeholder="Enter limit price"
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {qty > 0 && (
          <div className="bg-gray-50 rounded-lg p-4 space-y-2">
            <h3 className="font-semibold mb-2">Order Summary</h3>
            <div className="flex justify-between text-sm">
              <span>Quantity</span>
              <span>{qty}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Price</span>
              <span>₹{price.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm font-semibold">
              <span>{side === "buy" ? "Total Cost" : "Net Proceeds"}</span>
              <span className={side === "buy" ? "text-red-600" : "text-green-600"}>
                ₹{(qty * price).toFixed(2)}
              </span>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600">{error}</div>
      )}

      {/* Action Buttons */}
      <div className="flex space-x-4 mb-4">
        {onClose && (
          <button
            onClick={onClose}
            className="flex-1 py-3 px-4 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
        )}
        <button
          onClick={() => placeTradeMutation.mutate()}
          disabled={qty <= 0 || placeTradeMutation.isLoading}
          className={`flex-1 py-3 px-4 rounded-lg font-medium text-white transition-colors ${
            side === "buy"
              ? "bg-green-600 hover:bg-green-700 disabled:bg-gray-400"
              : "bg-red-600 hover:bg-red-700 disabled:bg-gray-400"
          }`}
        >
          {placeTradeMutation.isLoading ? "Placing Order..." : `${side === "buy" ? "Buy" : "Sell"} Now`}
        </button>
      </div>

      {/* Wallet Balance */}
      <div className="mt-4 p-3 bg-blue-50 rounded-lg flex items-center space-x-2 text-sm text-blue-800">
        <DollarSign className="h-4 w-4" />
        <span>Available Balance: ₹{formattedBalance}</span>

      </div>
    </div>
  );
};

export default TradingPanel;
