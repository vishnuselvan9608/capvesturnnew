import express from 'express';
import {
  getAssets,
  searchAssets,
  getMarketQuote
} from '../controllers/marketController.js';

const router = express.Router();

// List tradable stocks
router.get('/assets', getAssets);

// Search for assets
router.get('/search', searchAssets);

// Fetch market quote for a symbol
router.get('/quote/:symbol', getMarketQuote);

export default router;
