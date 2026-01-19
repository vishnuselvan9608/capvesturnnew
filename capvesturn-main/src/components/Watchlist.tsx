import React from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Star, TrendingUp, TrendingDown, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface WatchlistStock {
  symbol: string;
  price: string;
  change: string;
  changePercent: string;
  volume: string;
}

const fetchWatchlist = async (userId: string): Promise<WatchlistStock[]> => {
  const res = await fetch(`/api/watchlist/${userId}`);
  if (!res.ok) throw new Error('Failed to fetch watchlist');
  return res.json();
};

const removeFromWatchlistApi = async (userId: string, symbol: string) => {
  const res = await fetch(`/api/watchlist/${userId}/${symbol}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to remove from watchlist');
  return res.json();
};

const Watchlist: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Ensure we don’t run the query if user is undefined
  const { data: watchlistData = [], isLoading } = useQuery(
    ['watchlist', user?.id],
    () => user ? fetchWatchlist(user.id) : [],  // Conditional fetching
    { enabled: !!user, refetchInterval: 60000 } // refresh every minute
  );

  const removeMutation = useMutation(
    (symbol: string) => removeFromWatchlistApi(user!.id, symbol),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['watchlist', user?.id]);
      },
    }
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!watchlistData.length) {
    return (
      <div className="text-center py-8">
        <Star className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500">Your watchlist is empty</p>
        <p className="text-sm text-gray-400">Add stocks from the Markets page</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead>
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Symbol</th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Change</th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Volume</th>
            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {watchlistData.map((stock) => (
            <tr key={stock.symbol} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm font-medium text-gray-900">{stock.symbol}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-900">
                ₹{parseFloat(stock.price).toFixed(2)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right">
                <div
                  className={`flex items-center justify-end space-x-1 ${
                    parseFloat(stock.change) >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  {parseFloat(stock.change) >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                  <span className="text-sm">
                    {stock.change} ({stock.changePercent})
                  </span>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-900">
                {parseInt(stock.volume).toLocaleString()}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-center">
                <button
                  onClick={() => removeMutation.mutate(stock.symbol)}
                  className="text-gray-400 hover:text-red-600 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Watchlist;
