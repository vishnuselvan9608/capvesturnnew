import { useState, useEffect } from "react";
import { useQuery } from "react-query";
import { TrendingUp, TrendingDown, Search as SearchIcon, X } from "lucide-react";
import TradingPanel from "./TradingPanel";
import type { Asset } from "../types";

const API_BASE = "http://localhost:5000";

async function getAssets(filter: { exchange: "NSE" | "BSE"; tradeable?: boolean }): Promise<Asset[]> {
  const query = new URLSearchParams(filter as any).toString();
  const res = await fetch(`${API_BASE}/api/markets/assets?${query}`);
  if (!res.ok) throw new Error("Failed to load assets");
  return res.json();
}

async function searchAssets(term: string): Promise<Asset[]> {
  const res = await fetch(`${API_BASE}/api/markets/search?q=${term}`);
  if (!res.ok) throw new Error("Search failed");
  return res.json();
}

async function getQuote(symbol: string) {
  const res = await fetch(`${API_BASE}/api/markets/quote/${symbol}`);
  if (!res.ok) return null;
  return res.json();
}

const MarketsView = () => {
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedExchange, setSelectedExchange] = useState<"NSE" | "BSE">("NSE");
  const [liveQuotes, setLiveQuotes] = useState<Record<string, any>>({});

  // Load asset list
  const { data: assets = [], isLoading } = useQuery(
    ["assets", selectedExchange],
    () => getAssets({ exchange: selectedExchange, tradeable: true }),
    { staleTime: 60000 }
  );

  // Search
  const { data: searchResults = [] } = useQuery(
    ["assetSearch", searchTerm],
    () => searchAssets(searchTerm),
    { enabled: searchTerm.length > 2 }
  );

  const displayAssets: Asset[] = searchTerm.length > 2 ? searchResults : assets;

  // Fetch initial quotes
  useEffect(() => {
    if (displayAssets.length === 0) return;

    const fetchQuotes = async () => {
      const results = await Promise.all(displayAssets.map(a => getQuote(a.symbol)));
      const map: Record<string, any> = {};
      results.forEach((q, i) => { if (q) map[displayAssets[i].symbol] = q; });
      setLiveQuotes(map);
    };

    fetchQuotes();

    // Simulate live price updates every 3 seconds
    const interval = setInterval(() => {
      setLiveQuotes(prev => {
        const updated: Record<string, any> = { ...prev };
        Object.keys(updated).forEach(symbol => {
          const change = (Math.random() - 0.5) * 2; // random -1 to +1
          const price = Number(updated[symbol].price) + change;
          updated[symbol] = {
            ...updated[symbol],
            price: price > 0 ? price : 1,
            changePercent: ((price - Number(updated[symbol].price)) / Number(updated[symbol].price)) * 100
          };
        });
        return updated;
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [displayAssets]);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-8">

      <h1 className="text-2xl font-bold mb-4">Markets</h1>

      {/* Exchange Tabs */}
      <div className="flex flex-wrap gap-3 mb-4">

        {["NSE", "BSE"].map(ex => (
          <button
            key={ex}
            onClick={() => setSelectedExchange(ex as any)}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              selectedExchange === ex
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {ex}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <SearchIcon className="h-5 w-5 text-gray-400" />
        </div>
        <input
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          placeholder="Search stocks..."
          className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm("")}
            className="absolute inset-y-0 right-0 pr-3 flex items-center"
          >
            <X className="h-5 w-5 text-gray-400 hover:text-gray-600" />
          </button>
        )}
      </div>

      {/* Table */}
      <div className="hidden md:block bg-white rounded-xl shadow-sm overflow-x-auto">

        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Symbol</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Name</th>
              <th className="px-6 py-3 text-right text-sm font-medium text-gray-500">Price (₹)</th>
              <th className="px-6 py-3 text-right text-sm font-medium text-gray-500">Change (%)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {isLoading ? (
              <tr>
                <td colSpan={4} className="text-center py-6">Loading live data...</td>
              </tr>
            ) : (
              displayAssets.map(asset => {
                const quote = liveQuotes[asset.symbol];
                const change = quote ? Number(quote.changePercent) : 0;
                const isUp = change >= 0;

                return (
                  <tr
                    key={asset.id}
                    onClick={() => setSelectedAsset(asset)}
                    className="hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <td className="px-6 py-3 font-semibold">{asset.symbol}</td>
                    <td className="px-6 py-3 text-gray-500">{asset.name}</td>
                    <td className="px-6 py-3 text-right font-medium">
                      {quote ? Number(quote.price).toFixed(2) : "-"}
                    </td>
                    <td className={`px-6 py-3 text-right flex items-center justify-end space-x-1 ${isUp ? 'text-green-600' : 'text-red-600'}`}>
                      {isUp ? <TrendingUp size={16}/> : <TrendingDown size={16}/>}
                      <span>{quote ? Number(quote.changePercent).toFixed(2) : "-"}%</span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      {/* MOBILE LIST */}
<div className="md:hidden space-y-3">
  {isLoading ? (
    <div className="text-center py-6">Loading live data...</div>
  ) : (
    displayAssets.map(asset => {
      const quote = liveQuotes[asset.symbol];
      const change = quote ? Number(quote.changePercent) : 0;
      const isUp = change >= 0;

      return (
        <div
          key={asset.id}
          onClick={() => setSelectedAsset(asset)}
          className="bg-white rounded-lg shadow-sm p-4 cursor-pointer"
        >
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-semibold">{asset.symbol}</h3>
              <p className="text-sm text-gray-500">{asset.name}</p>
            </div>

            <div className="text-right">
              <p className="font-bold">
                ₹{quote ? Number(quote.price).toFixed(2) : "-"}
              </p>
              <div
                className={`flex items-center justify-end gap-1 text-sm ${
                  isUp ? "text-green-600" : "text-red-600"
                }`}
              >
                {isUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                {quote ? Number(quote.changePercent).toFixed(2) : "-"}%
              </div>
            </div>
          </div>
        </div>
      );
    })
  )}
</div>


      {/* Trading Panel */}
      {selectedAsset && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="max-w-2xl w-full">
            <TradingPanel asset={selectedAsset} onClose={() => setSelectedAsset(null)} />
          </div>
        </div>
      )}
    </div>
  );
};

export default MarketsView;
