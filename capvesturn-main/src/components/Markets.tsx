import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { useQuery } from 'react-query';
import { getQuote } from '../services/marketData';

const Markets: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'nse' | 'bse'>('nse');
  const [accessToken, setAccessToken] = useState<string | null>(null); // Store the access token

  // Example symbols for NSE and BSE
  const defaultSymbols = {
    nse: [
      "RELIANCE.NS", "TCS.NS", "HDFCBANK.NS", "INFY.NS", "ICICIBANK.NS",
      "LT.NS", "KOTAKBANK.NS", "ITC.NS", "SBIN.NS", "AXISBANK.NS",
      "BAJFINANCE.NS", "HINDUNILVR.NS", "BHARTIARTL.NS", "MARUTI.NS", "SUNPHARMA.NS",
      "ONGC.NS", "ADANIENT.NS", "NTPC.NS", "POWERGRID.NS", "ULTRACEMCO.NS",
      "TITAN.NS", "WIPRO.NS", "SHREECEM.NS", "TATASTEEL.NS", "JSWSTEEL.NS"
    ],
    bse: [
      "RELIANCE.BO", "TCS.BO", "HDFCBANK.BO", "INFY.BO", "ICICIBANK.BO",
      "LT.BO", "KOTAKBANK.BO", "ITC.BO", "SBIN.BO", "AXISBANK.BO",
      "BAJFINANCE.BO", "HINDUNILVR.BO", "BHARTIARTL.BO", "MARUTI.BO", "SUNPHARMA.BO",
      "ONGC.BO", "ADANIENT.BO", "NTPC.BO", "POWERGRID.BO", "ULTRACEMCO.BO",
      "TITAN.BO", "WIPRO.BO", "SHREECEM.BO", "TATASTEEL.BO", "JSWSTEEL.BO"
    ]
  };

  // Fetch the access token on component mount (you may get this from your authentication flow)
  useEffect(() => {
    const token = localStorage.getItem('access_token'); // Assuming the token is stored in localStorage after login
    setAccessToken(token);
  }, []);

  // Fetch live stock quotes using React Query
  const { data: stockData = [], isLoading, isError } = useQuery(
    ['stocks', activeTab],
    async () => {
      if (!accessToken) throw new Error("Access token is missing");

      const symbols = defaultSymbols[activeTab];

      const quotes = await Promise.all(
        symbols.map(async (symbol) => {
          try {
            console.log('Fetching data for symbol:', symbol); // Log symbol before API call

            if (!symbol) {
              console.error('Invalid symbol:', symbol);
              return {
                symbol,
                name: '',
                price: 0,
                change: 0,
                changePercent: 0,
                volume: 0,
              };
            }

            const q = await getQuote(symbol); // Call getQuote with only symbol

            return {
              symbol,
              name: q?.name ?? '',
              price: parseFloat(q?.price ?? 0),
              change: parseFloat(q?.change ?? 0),
              changePercent: parseFloat(q?.changePercent ?? 0),
              volume: parseInt(q?.volume ?? 0),
            };
          } catch (error) {
            console.error(`Error fetching data for ${symbol}:`, error);
            return {
              symbol,
              name: '',
              price: 0,
              change: 0,
              changePercent: 0,
              volume: 0,
            };
          }
        })
      );

      return quotes;
    },
    {
      refetchInterval: 5000, // Refresh data every 5 seconds
      staleTime: 3000,
      enabled: !!accessToken, // Only run query if access token is available
    }
  );

  if (isError) {
    return <div>Error loading stock data. Please try again later.</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Tabs for NSE and BSE */}
      <div className="flex space-x-6 mb-6">
        <button
          onClick={() => setActiveTab('nse')}
          className={activeTab === 'nse' ? 'text-blue-600 font-bold' : ''}
        >
          NSE
        </button>
        <button
          onClick={() => setActiveTab('bse')}
          className={activeTab === 'bse' ? 'text-blue-600 font-bold' : ''}
        >
          BSE
        </button>
      </div>

      {/* Table to display stock data */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="min-w-full">
          <thead>
            <tr className="bg-gray-50">
              <th className="px-6 py-3 text-left">Symbol</th>
              <th className="px-6 py-3 text-right">Price</th>
              <th className="px-6 py-3 text-right">Change</th>
              <th className="px-6 py-3 text-right">Volume</th>
            </tr>
          </thead>

          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={4} className="text-center py-6">
                  Loading live data...
                </td>
              </tr>
            ) : (
              stockData.map(stock => {
                const isUp = stock.change >= 0;

                return (
                  <tr key={stock.symbol} className="hover:bg-gray-50">
                    <td className="px-6 py-3">
                      <div className="font-semibold">{stock.symbol}</div>
                      <div className="text-sm text-gray-500">{stock.name}</div>
                    </td>

                    <td className="px-6 py-3 text-right">
                      ₹{stock.price.toFixed(2)}
                    </td>

                    <td className="px-6 py-3 text-right">
                      <div className={`flex items-center justify-end space-x-1 ${isUp ? 'text-green-600' : 'text-red-600'}`}>
                        {isUp ? <TrendingUp size={16}/> : <TrendingDown size={16}/>}
                        <span>
                          {stock.change.toFixed(2)} ({stock.changePercent.toFixed(2)}%)
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-3 text-right">
                      {stock.volume.toLocaleString()}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Markets;
