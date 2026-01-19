const mockHoldings = [
  { symbol: 'RELIANCE.NS', quantity: 10, avgPrice: 2450.75, ltp: 2567.30 },
  { symbol: 'HDFCBANK.NS', quantity: 15, avgPrice: 1575.25, ltp: 1498.60 },
];

export const getPortfolio = (req, res) => {
  const holdings = mockHoldings.map(h => {
    const pnl = (h.ltp - h.avgPrice) * h.quantity;
    const pnlPercent = ((h.ltp - h.avgPrice) / h.avgPrice) * 100;
    return { ...h, pnl, pnlPercent };
  });

  const totalInvestment = holdings.reduce((sum, h) => sum + h.avgPrice * h.quantity, 0);
  const currentValue = holdings.reduce((sum, h) => sum + h.ltp * h.quantity, 0);
  const totalPnL = currentValue - totalInvestment;
  const totalPnLPercent = (totalPnL / totalInvestment) * 100;

  res.json({
    totalInvestment,
    currentValue,
    totalPnL,
    totalPnLPercent,
    holdings
  });
};
