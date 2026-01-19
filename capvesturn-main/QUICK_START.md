# Quick Start Guide - Capvesturn Trading Platform

## Try the KYC Registration Flow

### Option 1: Create a New Account (Recommended)

1. **Start the Application**
   - The app should already be running
   - Navigate to the login page

2. **Click "Don't have an account? Sign up"**
   - This takes you to `/signup`

3. **Fill Out the 3-Step Form**

   **Step 1 - Account (Required)**
   ```
   Email: test@example.com
   Password: test123456
   Confirm Password: test123456
   ```

   **Step 2 - Personal Info (Required)**
   ```
   Full Name: John Doe
   Phone: 9876543210
   Date of Birth: 1990-01-01 (or any date)
   Risk Profile: Moderate (or choose any)
   ```

   **Step 3 - KYC Details (Required)**
   ```
   PAN: ABCDE1234F
   Address Line 1: 123 Main Street
   Address Line 2: Near City Center (optional)
   City: Mumbai
   State: Maharashtra
   Pincode: 400001
   ```

4. **Complete Registration**
   - Click "Complete Registration"
   - See success message
   - Click "Go to Dashboard"

5. **Start Trading!**
   - Your wallet has ₹10,000 to start
   - Browse markets
   - Add stocks to watchlist
   - Place buy/sell orders
   - View your portfolio

### Option 2: Use Pre-filled Test Data

Copy and paste these complete test credentials:

**Test Account 1**
```
Step 1:
Email: demo@capvesturn.com
Password: demo123456
Confirm: demo123456

Step 2:
Name: Demo Trader
Phone: 9876543210
DOB: 1995-06-15
Risk: Aggressive

Step 3:
PAN: DEMOP1234T
Address 1: 456 Market Street, Floor 3
Address 2: Opposite Stock Exchange
City: Mumbai
State: Maharashtra
Pincode: 400051
```

## What You Get After Registration

### Automatic Setup
✓ **User Account** - Secure authentication with email/password
✓ **Profile** - All your personal information saved
✓ **Wallet** - ₹10,000 demo balance ready to use
✓ **KYC Record** - Status marked as "pending"
✓ **Empty Portfolio** - Ready for your first trade
✓ **Watchlist** - Ready to track stocks

### Features You Can Access

1. **Dashboard** (`/dashboard`)
   - Portfolio summary
   - Recent transactions
   - Quick trade panel

2. **Markets** (`/markets`)
   - Browse all available stocks
   - View real-time prices (demo data)
   - Search for specific stocks
   - Add to watchlist

3. **Portfolio** (`/portfolio`)
   - View all your holdings
   - Track profit/loss
   - Average buy price
   - Current value

4. **Wallet** (`/wallet`)
   - Check balance
   - View transaction history
   - Add funds (demo)
   - Withdraw funds (demo)

5. **Trading**
   - Buy stocks (Market/Limit orders)
   - Sell holdings
   - Order history
   - Trade confirmation

## Sample Trading Workflow

### Make Your First Trade

1. **Go to Markets** (`/markets`)
   - See list of available stocks
   - Example: RELIANCE.NS, TCS.NS, INFY.NS

2. **Click on a Stock**
   - View price details
   - See stock information
   - Click "Buy" or "Sell"

3. **Place Order**
   - Enter quantity (e.g., 10 shares)
   - Choose order type:
     - Market: Execute at current price
     - Limit: Set your price
   - Review total amount
   - Confirm order

4. **Check Portfolio**
   - Navigate to Portfolio
   - See your holdings
   - View profit/loss
   - Current value vs invested

5. **Manage Wallet**
   - Check available balance
   - View transaction history
   - See all buy/sell transactions

## Important URLs

- **Login**: `/` or `/login`
- **Sign Up**: `/signup`
- **Dashboard**: `/dashboard`
- **Markets**: `/markets`
- **Portfolio**: `/portfolio`
- **Wallet**: `/wallet`
- **Intraday Trading**: `/intraday`

## Demo Data Available

### Pre-seeded Stocks (NSE)
- RELIANCE - Reliance Industries Ltd
- TCS - Tata Consultancy Services Ltd
- INFY - Infosys Ltd
- HDFCBANK - HDFC Bank Ltd
- ICICIBANK - ICICI Bank Ltd
- BHARTIARTL - Bharti Airtel Ltd
- HINDUNILVR - Hindustan Unilever Ltd
- ITC - ITC Ltd
- KOTAKBANK - Kotak Mahindra Bank Ltd
- LT - Larsen & Toubro Ltd

### Initial Wallet Balance
- Every new user gets **₹10,000** demo balance
- Can be used for trading immediately
- Demo deposits/withdrawals available

## Troubleshooting

### "Database error saving new user"
**Solution**:
- Check browser console for details
- Verify Supabase connection
- Ensure database migrations are applied

### "All fields are required"
**Solution**:
- Fill all required fields
- Check validation messages
- Ensure password is min 6 chars

### "PAN must be 10 characters"
**Solution**:
- PAN format: 5 letters + 4 digits + 1 letter
- Example: ABCDE1234F
- Automatically converted to uppercase

### Can't see any stocks in Markets
**Solution**:
- Wait for page to load
- Check browser console
- Assets should auto-seed on first load

### Wallet shows ₹0
**Solution**:
- Logout and login again
- Check database triggers are running
- New users should automatically get ₹10,000

## Security Notes

### Your Data is Protected
- ✓ Passwords encrypted by Supabase
- ✓ Row Level Security (RLS) enabled
- ✓ Users can only access their own data
- ✓ PAN and personal info securely stored
- ✓ All database queries authenticated

### Best Practices
- Use a strong password
- Don't share credentials
- Logout when done
- Check transaction history regularly

## Next Steps

After registration, explore these features:

1. **Add Stocks to Watchlist**
   - Track your favorite stocks
   - Get quick access from dashboard
   - Monitor price changes

2. **Place Your First Order**
   - Start with small quantities
   - Try both buy and sell
   - Experiment with limit orders

3. **Monitor Your Portfolio**
   - Check daily P&L
   - Track overall performance
   - Review investment strategy

4. **Manage Your Wallet**
   - Add demo funds
   - View transaction history
   - Understand fee structure

## Need Help?

### Documentation
- `TEST_REGISTRATION.md` - Detailed test cases
- `KYC_FLOW.md` - Technical documentation
- `README.md` - Project overview

### Debug Mode
Open browser console (F12) to see:
- API requests/responses
- Error details
- State changes
- Database queries

## Platform Features Summary

| Feature | Status | Description |
|---------|--------|-------------|
| User Registration | ✅ Complete | 3-step KYC process |
| Email/Password Auth | ✅ Complete | Supabase Auth |
| Profile Management | ✅ Complete | Personal info storage |
| Wallet System | ✅ Complete | Balance tracking |
| Stock Trading | ✅ Complete | Buy/Sell orders |
| Portfolio Tracking | ✅ Complete | Holdings & P&L |
| Watchlist | ✅ Complete | Favorite stocks |
| Market Data | ✅ Complete | NSE stocks (demo) |
| Transaction History | ✅ Complete | All wallet activity |
| KYC Verification | 🚧 Pending | Currently marked as pending |

## Enjoy Trading! 🚀

You're all set! Start exploring the platform and try out all the features. Remember, this is a demo with simulated data, so feel free to experiment without any real financial risk.

Happy Trading! 📈
