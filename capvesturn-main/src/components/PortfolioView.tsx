// ========================
// PortfolioView.tsx
// ========================
import React, { useState, useEffect } from "react";
import { useQuery } from "react-query";
import { useWallet } from "../context/WalletContext";
import type { Asset, Holding, Order, StockQuote } from "../types";

const API_BASE = "http://localhost:5000";

/* ========================
   API CALLS
======================== */
async function getHoldings(): Promise<Holding[]> {
  const res = await fetch(`${API_BASE}/api/portfolio/holdings`);
  if (!res.ok) throw new Error("Failed to fetch holdings");
  return res.json();
}

async function getOrders(): Promise<Order[]> {
  const res = await fetch(`${API_BASE}/api/portfolio/orders`);
  if (!res.ok) throw new Error("Failed to fetch orders");
  return res.json();
}

async function getQuotes(
  symbols: string[]
): Promise<Record<string, StockQuote>> {
  const quotesArray = await Promise.all(
    symbols.map((s) =>
      fetch(`${API_BASE}/api/markets/quote/${s}`)
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null)
    )
  );

  const quotesMap: Record<string, StockQuote> = {};
  quotesArray.forEach((q) => {
    if (q) quotesMap[q.symbol] = q;
  });

  return quotesMap;
}

/* ========================
   COMPONENT
======================== */
const PortfolioView: React.FC = () => {
  const {
    balance = 0,
    addFunds,
    withdrawFunds,
    deductForPurchase,
    addFromSale,
    refreshWallet,
  } = useWallet();

  const [searchTerm, setSearchTerm] = useState("");
  const [market, setMarket] = useState<Asset[]>([]);
  const [quotes, setQuotes] = useState<Record<string, StockQuote>>({});
  const [fundAmount, setFundAmount] = useState<number>(0);
  const [loadingPayment, setLoadingPayment] = useState(false);
  const [loadingWithdraw, setLoadingWithdraw] = useState(false);

  const { data: holdings = [], refetch: refetchHoldings } =
    useQuery<Holding[]>(["holdings"], getHoldings);

  const { data: orders = [], refetch: refetchOrders } =
    useQuery<Order[]>(["orders"], getOrders);

  /* ========================
     FETCH ASSETS + QUOTES
  ======================== */
  useEffect(() => {
    async function fetchAssetsAndQuotes() {
      try {
        const [nse, bse] = await Promise.all([
          fetch(
            `${API_BASE}/api/markets/assets?exchange=NSE&tradeable=true`
          ).then((r) => r.json()),
          fetch(
            `${API_BASE}/api/markets/assets?exchange=BSE&tradeable=true`
          ).then((r) => r.json()),
        ]);

        const allAssets: Asset[] = [...nse, ...bse];
        const symbols = allAssets.map((a) => a.symbol);
        const quotesMap = await getQuotes(symbols);

        setMarket(allAssets);
        setQuotes(quotesMap);
      } catch (err) {
        console.error(err);
      }
    }

    fetchAssetsAndQuotes();
    const interval = setInterval(fetchAssetsAndQuotes, 5000);
    return () => clearInterval(interval);
  }, []);

  const getPrice = (s: Asset) =>
    parseFloat(quotes[s.symbol]?.price ?? "0");

  const getChangePercent = (s: Asset) =>
    parseFloat(quotes[s.symbol]?.changePercent ?? "0");

  /* ========================
     PORTFOLIO CALCULATIONS
  ======================== */
  const totalInvested = holdings.reduce(
    (sum, h) => sum + h.average_price * h.quantity,
    0
  );

  const currentValue = holdings.reduce(
    (sum, h) => sum + (h.current_price ?? 0) * h.quantity,
    0
  );

  const pnl = currentValue - totalInvested;

  const filteredMarket = market.filter(
    (s) =>
      s.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  /* ========================
     WALLET ACTIONS
  ======================== */
  const handleAddFunds = async () => {
    if (fundAmount <= 0) return alert("Enter a valid amount");

    setLoadingPayment(true);
    try {
      const success = await addFunds(fundAmount, "manual");
      if (success) {
        await refreshWallet();
        alert(`Added ₹${fundAmount.toFixed(2)} successfully`);
        setFundAmount(0);
      }
    } finally {
      setLoadingPayment(false);
    }
  };

  const handleWithdrawFunds = async () => {
    if (fundAmount <= 0) return alert("Enter a valid amount");
    if (fundAmount > balance) return alert("Insufficient balance");

    setLoadingWithdraw(true);
    try {
      const success = await withdrawFunds(fundAmount, "manual");
      if (success) {
        await refreshWallet();
        alert(`Withdrew ₹${fundAmount.toFixed(2)} successfully`);
        setFundAmount(0);
      }
    } finally {
      setLoadingWithdraw(false);
    }
  };

  const handleBuy = async (symbol: string, price: number, qty: number) => {
    const total = price * qty;
    if (total > balance) return alert("Insufficient balance");

    const success = await deductForPurchase(total, symbol);
    if (success) {
      await refreshWallet();
      refetchHoldings();
      refetchOrders();
      alert(`Bought ${qty} shares of ${symbol}`);
    }
  };

  const handleSell = async (symbol: string, price: number, qty: number) => {
    await addFromSale(price * qty, symbol);
    await refreshWallet();
    refetchHoldings();
    refetchOrders();
    alert(`Sold ${qty} shares of ${symbol}`);
  };

  /* ========================
     UI
  ======================== */
  return (
    <div style={{ padding: 20 }}>
      <h2>📊 Portfolio</h2>
      <p>Wallet Balance: ₹{Number(balance).toFixed(2)}</p>

      {/* Add / Withdraw */}
      <div className="flex flex-col md:flex-row gap-2">
        <input
          type="number"
          value={fundAmount}
          onChange={(e) => setFundAmount(Number(e.target.value))}
          placeholder="Enter amount"
          className="border p-2 rounded"
        />
        <button onClick={handleAddFunds} className="border p-2 rounded">
          Add Funds
        </button>
        <button onClick={handleWithdrawFunds} className="border p-2 rounded">
          Withdraw
        </button>
      </div>

      {/* Summary */}
      <div className="mt-4">
        <p>Total Invested: ₹{totalInvested.toFixed(2)}</p>
        <p>Current Value: ₹{currentValue.toFixed(2)}</p>
        <p className={pnl >= 0 ? "text-green-600" : "text-red-600"}>
          P&L: ₹{pnl.toFixed(2)}
        </p>
      </div>

      <h3 className="text-lg font-semibold">Holdings</h3>

{/* ===== MOBILE HOLDINGS ===== */}
<div className="md:hidden space-y-3">
  {holdings.length === 0 ? (
    <p>No holdings yet</p>
  ) : (
    holdings.map(h => {
      const value = (h.current_price ?? 0) * h.quantity;
      const invested = h.average_price * h.quantity;
      const diff = value - invested;

      return (
        <div key={h.id} className="bg-white p-4 rounded shadow">
          <div className="flex justify-between">
            <strong>{h.asset?.symbol ?? h.asset_id}</strong>
            <span className={diff >= 0 ? "text-green-600" : "text-red-600"}>
              ₹{diff.toFixed(2)}
            </span>
          </div>
          <p>Qty: {h.quantity}</p>
          <p>Avg: ₹{h.average_price.toFixed(2)}</p>
          <p>Current: ₹{(h.current_price ?? 0).toFixed(2)}</p>
        </div>
      );
    })
  )}
</div>

{/* ===== DESKTOP HOLDINGS TABLE ===== */}


<h3 className="text-lg font-semibold mt-6">Orders</h3>

{/* MOBILE */}
<div className="md:hidden space-y-3">
  {orders.length === 0 ? (
    <p>No orders yet</p>
  ) : (
    orders.map(o => (
      <div key={o.id} className="bg-white p-4 rounded shadow">
        <div className="flex justify-between">
          <strong>{o.asset?.symbol ?? o.asset_id}</strong>
          <span className={o.side === "buy" ? "text-green-600" : "text-red-600"}>
            {o.side.toUpperCase()}
          </span>
        </div>
        <p>Qty: {o.quantity}</p>
        <p>Price: ₹{(o.price ?? 0).toFixed(2)}</p>
        <p>Status: {o.status}</p>
      </div>
    ))
  )}
</div>

{/* DESKTOP */}


{/* ===== DESKTOP LIVE MARKET TABLE ===== */}

      <h3 className="text-lg font-semibold mt-6">🌐 All Live Stocks</h3>

{/* MOBILE */}
<div className="md:hidden space-y-3">
  {filteredMarket.map(s => {
    const price = getPrice(s);
    const change = getChangePercent(s);
    return (
      <div key={s.symbol} className="bg-white p-4 rounded shadow">
        <div className="flex justify-between">
          <strong>{s.symbol}</strong>
          <span className={change >= 0 ? "text-green-600" : "text-red-600"}>
            {change.toFixed(2)}%
          </span>
        </div>
        <p>{s.name}</p>
        <p>₹{price.toFixed(2)}</p>
        <div className="flex gap-2 mt-2">
          <button onClick={() => handleBuy(s.symbol, price, 1)}>Buy</button>
          <button onClick={() => handleSell(s.symbol, price, 1)}>Sell</button>
        </div>
      </div>
    );
  })}
</div>

{/* DESKTOP */}
<div className="hidden md:block overflow-x-auto">
  <table width="100%" cellPadding={8}>
    <thead>
      <tr>
        <th>Symbol</th>
        <th>Name</th>
        <th>Price</th>
        <th>Change%</th>
        <th>Actions</th>
      </tr>
    </thead>
    <tbody>
      {filteredMarket.map(s => {
        const price = getPrice(s);
        const change = getChangePercent(s);
        return (
          <tr key={s.symbol}>
            <td>{s.symbol}</td>
            <td>{s.name}</td>
            <td>₹{price.toFixed(2)}</td>
            <td>{change.toFixed(2)}%</td>
            <td>
              <button onClick={() => handleBuy(s.symbol, price, 1)}>Buy</button>
              <button onClick={() => handleSell(s.symbol, price, 1)}>Sell</button>
            </td>
          </tr>
        );
      })}
    </tbody>
  </table>
</div>

    </div>
  );
};

export default PortfolioView;
