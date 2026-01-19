// services/database.js

const exchanges = ['NSE', 'BSE'];
const baseSymbols = [
  'RELIANCE','TCS','HDFCBANK','INFY','ICICIBANK',
  'LT','HINDUNILVR','KOTAKBANK','BAJFINANCE','AXISBANK',
  'ITC','MARUTI','TITAN','SUNPHARMA','ONGC',
  'TECHM','SBIN','ADANIPORTS','M&M','POWERGRID',
  'NTPC','ULTRACEMCO','HCLTECH','BPCL','HEROMOTOCO'
];

const mockAssets = [];
let idCounter = 1;

// Generate 50+ assets dynamically for both NSE and BSE
for (const exchange of exchanges) {
  for (const symbol of baseSymbols) {
    mockAssets.push({
      id: idCounter++,
      symbol: exchange === 'BSE' ? `${symbol}.BO` : symbol,
      name: `${symbol} ${exchange === 'BSE' ? '(BSE)' : ''}`,
      exchange,
      tradeable: true
    });
  }
}

export const assetService = {
  async getAssets({ exchange, tradeable }) {
    return mockAssets.filter(a => a.exchange === exchange && a.tradeable === tradeable);
  },
  async searchAssets(q) {
    return mockAssets.filter(a =>
      a.symbol.toLowerCase().includes(q.toLowerCase()) ||
      a.name.toLowerCase().includes(q.toLowerCase())
    );
  }
};
