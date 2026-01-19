import axios from 'axios';

const API_KEY = 'EFDCOQ6MMDHHEDRC';
const BASE_URL = 'https://www.alphavantage.co/query';

export interface StockQuote {
  symbol: string;
  price: string;
  change: string;
  changePercent: string;
  volume: string;
  name?: string;
}

export const getQuote = async (symbol: string): Promise<StockQuote> => {
  try {
    const response = await axios.get(BASE_URL, {
      params: {
        function: 'GLOBAL_QUOTE',
        symbol,
        apikey: API_KEY
      }
    });

    const data = response.data['Global Quote'];
    return {
      symbol: data['01. symbol'],
      price: data['05. price'],
      change: data['09. change'],
      changePercent: data['10. change percent'],
      volume: data['06. volume']
    };
  } catch (error) {
    console.error('Error fetching quote:', error);
    throw error;
  }
};