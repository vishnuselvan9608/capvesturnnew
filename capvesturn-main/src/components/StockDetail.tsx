import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useWallet } from '../context/WalletContext';
import CandlestickChart from './CandlestickChart';
import { X, AlertCircle, Star } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from 'react-query';

interface StockDetailProps {
  stock: {
    symbol: string;
    name?: string;
    price: string;
    change: string;
    changePercent: string;
    volume: string;
  };
  onClose: () => void;
}

interface TradeModalProps {
  type: 'buy' | 'sell';
  stock: StockDetailProps['stock'];
  onClose: () => void;
  onSubmit: (quantity: number, price: number) => void;
  maxQuantity?: number;
  walletBalance: number;
}

const TradeModal: React.FC<TradeModalProps> = ({
  type,
  stock,
  onClose,
  onSubmit,
  maxQuantity,
  walletBalance
}) => {
  const [quantity, setQuantity] = useState('1');
  const [error, setError] = useState('');
  const price = parseFloat(stock.price);
  const total = price * parseInt(quantity || '0');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseInt(quantity);

    if (type === 'buy') {
      if (total > walletBalance) {
        setError('Insufficient funds in wallet');
        return;
      }
    } else if (type === 'sell' && maxQuantity !== undefined) {
      if (qty > maxQuantity) {
        setError(`You can only sell up to ${maxQuantity} shares`);
        return;
      }
    }

    if (qty < 1) {
      setError('Quantity must be at least 1');
      return;
    }

    onSubmit(qty, price);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold">
            {type === 'buy' ? 'Buy' : 'Sell'} {stock.symbol}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Market Price
            </label>
            <input
              type="text"
              value={`₹${price.toFixed(2)}`}
              disabled
              className="w-full px-3 py-2 bg-gray-50 border rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Quantity
            </label>
            <input
              type="number"
              value={quantity}
              onChange={(e) => {
                setQuantity(e.target.value);
                setError('');
              }}
              min="1"
              max={type === 'sell' ? maxQuantity : undefined}
              required
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {type === 'sell' && maxQuantity !== undefined && (
              <p className="text-sm text-gray-600 mt-1">
                Available: {maxQuantity} shares
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Total Value
            </label>
            <input
              type="text"
              value={`₹${total.toFixed(2)}`}
              disabled
              className="w-full px-3 py-2 bg-gray-50 border rounded-lg"
            />
          </div>

          {error && (
            <div className="flex items-center space-x-2 text-red-600 text-sm">
              <AlertCircle className="h-4 w-4" />
              <span>{error}</span>
            </div>
          )}

          {type === 'buy' && (
            <div className="text-sm text-gray-600">
              Available Balance: ₹{walletBalance.toFixed(2)}
            </div>
          )}

          <button
            type="submit"
            className={`w-full py-2 px-4 text-white rounded-lg font-medium ${
              type === 'buy'
                ? 'bg-blue-600 hover:bg-blue-700'
                : 'bg-red-600 hover:bg-red-700'
            }`}
          >
            {type === 'buy' ? 'Buy' : 'Sell'} {stock.symbol}
          </button>
        </form>
      </div>
    </div>
  );
};

const StockDetail: React.FC<StockDetailProps> = ({ stock, onClose }) => {
  const [showTradeModal, setShowTradeModal] = useState<'buy' | 'sell' | null>(null);
  const { user } = useAuth();
  const { balance, deductForPurchase, addFromSale } = useWallet();
  const queryClient = useQueryClient();

  // Fetch if stock is in watchlist from backend
  const { data: isWatchlisted = false } = useQuery(
    ['watchlist', user?.id, stock.symbol],
    async () => {
      const res = await fetch(`/api/watchlist/check?userId=${user!.id}&symbol=${stock.symbol}`);
      const data = await res.json();
      return data.inWatchlist;
    },
    { enabled: !!user }
  );

  // Toggle watchlist via backend
  const toggleWatchlistMutation = useMutation(
    async () => {
      if (!user) throw new Error('User not authenticated');

      const method = isWatchlisted ? 'DELETE' : 'POST';
      const res = await fetch('/api/watchlist', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, symbol: stock.symbol }),
      });

      if (!res.ok) throw new Error('Failed to update watchlist');
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['watchlist', user?.id]);
        queryClient.invalidateQueries(['watchlist', user?.id, stock.symbol]);
      },
    }
  );

  const handleTrade = async (quantity: number, price: number) => {
    const total = quantity * price;

    if (showTradeModal === 'buy') {
      const success = await deductForPurchase(total, stock.symbol);
      if (success) queryClient.invalidateQueries(['portfolio']);
    } else if (showTradeModal === 'sell') {
      await addFromSale(total, stock.symbol);
      queryClient.invalidateQueries(['portfolio']);
    }
  };

  // Example holdings
  const { data: holdings } = useQuery(
    ['portfolio', user?.id],
    () => ({
      [stock.symbol]: { quantity: 10, avgPrice: parseFloat(stock.price) }
    }),
    { enabled: !!user }
  );

  const currentHolding: number = holdings?.[stock.symbol]?.quantity || 0;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-2xl font-bold">{stock.name || stock.symbol}</h2>
              <button
                onClick={() => toggleWatchlistMutation.mutate()}
                className={`p-1.5 rounded-full transition-colors ${
                  isWatchlisted
                    ? 'text-yellow-500 hover:text-yellow-600'
                    : 'text-gray-400 hover:text-yellow-500'
                }`}
              >
                <Star className="h-5 w-5" fill={isWatchlisted ? 'currentColor' : 'none'} />
              </button>
            </div>
            <p className="text-gray-600">{stock.symbol}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="mb-6">
          <div className="flex items-baseline space-x-4">
            <span className="text-3xl font-bold">₹{parseFloat(stock.price).toFixed(2)}</span>
            <span className={`text-lg ${parseFloat(stock.change) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {stock.change} ({stock.changePercent})
            </span>
          </div>
          <p className="text-sm text-gray-600 mt-1">Volume: {parseInt(stock.volume).toLocaleString()}</p>
        </div>

        <div className="mb-6">
          <CandlestickChart symbol={stock.symbol} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => setShowTradeModal('buy')}
            className="w-full py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
          >
            Buy
          </button>
          <button
            onClick={() => setShowTradeModal('sell')}
            className="w-full py-2 px-4 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium"
            disabled={currentHolding === 0}
          >
            Sell
          </button>
        </div>

        {showTradeModal && (
          <TradeModal
            type={showTradeModal}
            stock={stock}
            onClose={() => setShowTradeModal(null)}
            onSubmit={handleTrade}
            maxQuantity={showTradeModal === 'sell' ? currentHolding : undefined}
            walletBalance={balance}
          />
        )}
      </div>
    </div>
  );
};

export default StockDetail;
