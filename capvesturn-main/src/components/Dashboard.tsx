import React from "react";
import { useQuery } from "react-query";
import {
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import type { Holding, Order } from "../types";

const API_BASE = "http://localhost:5000";

/* ================= API ================= */
const getHoldings = async (): Promise<Holding[]> =>
  fetch(`${API_BASE}/api/portfolio/holdings`).then(r => r.json());

const getOrders = async (): Promise<Order[]> =>
  fetch(`${API_BASE}/api/portfolio/orders`).then(r => r.json());

const getQuote = async (symbol: string) =>
  fetch(`${API_BASE}/api/markets/quote/${symbol}`).then(r => r.json());

/* ================= COMPONENT ================= */
const Dashboard: React.FC = () => {
  /* ===== Market Indices ===== */
  const indices = [
    { name: "NIFTY 50", value: "22,212.70", change: "+0.42%", up: true },
    { name: "SENSEX", value: "73,158.24", change: "+0.35%", up: true },
    { name: "BANK NIFTY", value: "46,751.15", change: "-0.12%", up: false },
  ];

  /* ===== Portfolio ===== */
  const { data: holdings = [] } = useQuery("holdings", getHoldings);
  const { data: orders = [] } = useQuery("orders", getOrders);

  /* ===== Popular Stocks ===== */
  const popularSymbols = ["RELIANCE.NS", "TCS.NS", "INFY.NS", "HDFCBANK.NS"];

  const { data: popularQuotes = {} } = useQuery(
    "popularQuotes",
    async () => {
      const quotes = await Promise.all(
        popularSymbols.map(s => getQuote(s))
      );
      return Object.fromEntries(quotes.map(q => [q.symbol, q]));
    },
    { refetchInterval: 5000 }
  );

  /* ===== Derived ===== */
  const openOrders = orders.filter(o =>
    ["pending", "submitted", "partial"].includes(o.status)
  ).length;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-8">

      {/* ================= MARKET INDICES ================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {indices.map(i => (
          <div key={i.name} className="bg-white p-6 rounded-xl shadow-sm">
            <div className="flex justify-between items-center">
              <h3 className="text-gray-500 text-sm">{i.name}</h3>
              {i.up ? (
                <ArrowUpRight className="text-green-600" />
              ) : (
                <ArrowDownRight className="text-red-600" />
              )}
            </div>
            <p className="text-2xl font-bold mt-2">{i.value}</p>
            <p className={i.up ? "text-green-600" : "text-red-600"}>
              {i.change}
            </p>
          </div>
        ))}
      </div>

      {/* ================= PORTFOLIO SNAPSHOT ================= */}
      <div className="bg-white p-6 rounded-xl shadow-sm">
        <h2 className="text-lg font-semibold mb-4">Portfolio Overview</h2>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <p className="text-gray-500 text-sm">Total Holdings</p>
            <p className="text-2xl font-bold">{holdings.length}</p>
          </div>
          <div>
            <p className="text-gray-500 text-sm">Open Orders</p>
            <p className="text-2xl font-bold">{openOrders}</p>
          </div>
        </div>
      </div>

      {/* ================= HOLDINGS PREVIEW ================= */}
      <div className="bg-white p-6 rounded-xl shadow-sm">
        <h2 className="text-lg font-semibold mb-4">Your Holdings</h2>

        {holdings.length === 0 && (
          <p className="text-gray-500">No holdings yet</p>
        )}

        {holdings.slice(0, 5).map(h => {
          const invested = h.average_price * h.quantity;
          const current = (h.current_price ?? 0) * h.quantity;
          const pnl = current - invested;

          return (
            <div
              key={h.id}
              className="flex justify-between items-center py-3 border-b last:border-none"
            >
              <div>
                <p className="font-medium">
                  {h.asset?.symbol ?? h.asset_id}
                </p>
                <p className="text-sm text-gray-500">
                  Qty {h.quantity} @ ₹{h.average_price.toFixed(2)}
                </p>
              </div>
              <span className={pnl >= 0 ? "text-green-600" : "text-red-600"}>
                ₹{pnl.toFixed(2)}
              </span>
            </div>
          );
        })}
      </div>

      {/* ================= RECENT ORDERS ================= */}
      <div className="bg-white p-6 rounded-xl shadow-sm">
        <h2 className="text-lg font-semibold mb-4">Recent Orders</h2>

        {orders.length === 0 && (
          <p className="text-gray-500">No orders yet</p>
        )}

        {orders.slice(0, 5).map(o => (
          <div
            key={o.id}
            className="flex justify-between items-center py-3 border-b last:border-none"
          >
            <span>
              {o.asset?.symbol ?? o.asset_id} ({o.side.toUpperCase()})
            </span>
            <span
              className={
                o.status === "filled"
                  ? "text-green-600"
                  : o.status === "rejected" || o.status === "cancelled"
                  ? "text-red-600"
                  : "text-yellow-600"
              }
            >
              {o.status}
            </span>
          </div>
        ))}
      </div>

      {/* ================= POPULAR STOCKS ================= */}
      <div className="bg-white p-6 rounded-xl shadow-sm">
        <h2 className="text-lg font-semibold mb-4">Popular Stocks</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.values(popularQuotes).map((q: any) => {
            const up = Number(q.changePercent) >= 0;
            return (
              <div key={q.symbol} className="border p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="font-semibold">{q.symbol}</span>
                  <span
                    className={`flex items-center gap-1 ${
                      up ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {up ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                    {Number(q.changePercent).toFixed(2)}%
                  </span>
                </div>
                <p className="text-xl font-bold mt-1">
                  ₹{Number(q.price).toFixed(2)}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
