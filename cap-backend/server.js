// server.js
import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';

// Load the main .env file for environment variables
dotenv.config();

// Load the api.env file for API credentials
dotenv.config({ path: './api.env' });

import authRoutes from './routes/auth.js';
import marketsRoutes from './routes/markets.js';
import portfolioRoutes from './routes/portfolio.js';
import profileRoutes from './routes/profile.js';
import walletRoutes from './routes/wallet.js';

const app = express();

// Use environment variable for port, fallback to 5000 if not set
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Mount routers
app.use('/api', authRoutes);
app.use('/api/markets', marketsRoutes);
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/wallet', walletRoutes);

// Health check route (optional)
app.get('/', (req, res) => res.send('API is running'));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
