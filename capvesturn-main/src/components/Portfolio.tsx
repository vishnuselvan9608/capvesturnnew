import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

const Portfolio = () => {
  const holdings = [
    {
      name: 'Reliance Industries',
      quantity: 10,
      avgPrice: 2450.75,
      ltp: 2567.30,
      currentValue: 25673.00,
      pnl: 1165.50,
      pnlPercentage: 4.76,
    },
    {
      name: 'HDFC Bank',
      quantity: 15,
      avgPrice: 1575.25,
      ltp: 1498.60,
      currentValue: 22479.00,
      pnl: -1149.75,
      pnlPercentage: -4.86,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
        <h2 className="text-xl font-semibold mb-6">Your Holdings</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Stock
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Quantity
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Avg. Price
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  LTP
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Current Value
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  P&L
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {holdings.map((stock) => (
                <tr key={stock.name}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {stock.name}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-900">
                    {stock.quantity}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-900">
                    ₹{stock.avgPrice.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-900">
                    ₹{stock.ltp.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-900">
                    ₹{stock.currentValue.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className={`flex items-center justify-end space-x-1 ${
                      stock.pnl >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {stock.pnl >= 0 ? (
                        <TrendingUp className="h-4 w-4" />
                      ) : (
                        <TrendingDown className="h-4 w-4" />
                      )}
                      <span className="text-sm">
                        ₹{Math.abs(stock.pnl).toFixed(2)} ({stock.pnlPercentage.toFixed(2)}%)
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-semibold mb-6">Buy Orders</h2>
          <div className="space-y-4">
            {/* Add buy orders here */}
            <p className="text-gray-500 text-center">No pending buy orders</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-semibold mb-6">Sell Orders</h2>
          <div className="space-y-4">
            {/* Add sell orders here */}
            <p className="text-gray-500 text-center">No pending sell orders</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Portfolio;