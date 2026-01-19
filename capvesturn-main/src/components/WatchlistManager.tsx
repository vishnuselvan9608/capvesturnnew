// src/components/WatchlistManager.tsx
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Star, TrendingUp, TrendingDown, X, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface WatchlistStock {
  symbol: string;
  price: string;
  change: string;
  changePercent: string;
  volume: string;
}

const fetchWatchlist = async (userId: string): Promise<string[]> => {
  const res = await fetch(`/api/watchlist/${userId}`);
  if (!res.ok) throw new Error('Failed to fetch watchlist');
  return res.json();
};

const fetchQuote = async (symbol: string): Promise<WatchlistStock> => {
  const res = await fetch(`/api/quote/${symbol}`);
  if (!res.ok) throw new Error('Failed to fetch quote');
  return res.json();
};

const addSymbol = async (userId: string, symbol: string) => {
  const res = await fetch(`/api/watchlist`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, symbol }),
  });
  if (!res.ok) throw new Error('Failed to add symbol');
};

const removeSymbol = async (userId: string, symbol: string) => {
  const res = await fetch(`/api/watchlist/${userId}/${symbol}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to remove symbol');
};

const WatchlistManager = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const { data: watchlistSymbols = [] } = useQuery<string[]>(
    ['watchlist', user?.id],
    () => fetchWatchlist(user!.id),
    { enabled: !!user }
  );

  const { data: watchlistData = [] } = useQuery<WatchlistStock[]>(
    ['watchlistQuotes', watchlistSymbols],
    async () => {
      if (!watchlistSymbols.length) return [];
      const quotes = await Promise.all(
        watchlistSymbols.map(symbol => fetchQuote(symbol))
      );
      return quotes;
    },
    { enabled: watchlistSymbols.length > 0, refetchInterval: 30000 }
  );

  const addMutation = useMutation(
    (symbol: string) => addSymbol(user!.id, symbol),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['watchlist', user?.id]);
        setShowAddModal(false);
        setSearchTerm('');
      },
    }
  );

  const removeMutation = useMutation(
    (symbol: string) => removeSymbol(user!.id, symbol),
    {
      onSuccess: () => queryClient.invalidateQueries(['watchlist', user?.id]),
    }
  );

  if (!user) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Please login to view your watchlist</p>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">My Watchlist</h2>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          <span>Add Stock</span>
        </button>
      </div>

      {/* Watchlist Table */}
      {watchlistData.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <Star className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 mb-4">Your watchlist is empty</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Add Your First Stock
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {watchlistData.map((stock) => {
            const change = parseFloat(stock.changePercent);
            const isPositive = change >= 0;

            return (
              <div
                key={stock.symbol}
                className="flex items-center justify-between p-4 bg-white rounded-lg border hover:shadow-sm transition-shadow"
              >
                <div>
                  <h3 className="font-semibold">{stock.symbol}</h3>
                </div>

                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <p className="font-semibold">₹{parseFloat(stock.price).toFixed(2)}</p>
                    <div className="flex items-center space-x-1 justify-end">
                      {isPositive ? (
                        <TrendingUp className="h-3 w-3 text-green-500" />
                      ) : (
                        <TrendingDown className="h-3 w-3 text-red-500" />
                      )}
                      <span className={`text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                        {stock.changePercent}%
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => removeMutation.mutate(stock.symbol)}
                    className="p-2 hover:bg-gray-100 rounded-full"
                  >
                    <X className="h-4 w-4 text-gray-400" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl w-full max-w-md p-6 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Add Stock</h2>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setSearchTerm('');
                }}
                className="p-2 hover:bg-gray-100 rounded-full"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Enter symbol e.g. AAPL"
              className="w-full px-4 py-2 border rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <button
              onClick={() => addMutation.mutate(searchTerm.toUpperCase())}
              disabled={!searchTerm || addMutation.isLoading}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              Add to Watchlist
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default WatchlistManager;
