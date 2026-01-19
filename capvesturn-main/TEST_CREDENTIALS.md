# Test User Credentials - Ready to Use!

## ✅ Dummy User Successfully Created

A fully functional test user has been created in the database with all required data.

## 🔐 Login Credentials

```
Email: demo@capvesturn.com
Password: demo123456
```

**Copy and use these credentials to login to the application!**

## 👤 User Profile Details

| Field | Value |
|-------|-------|
| **Full Name** | Demo User |
| **Email** | demo@capvesturn.com |
| **Phone** | 9876543210 |
| **PAN Card** | DEMOP1234T |
| **Date of Birth** | May 15, 1990 |
| **Risk Profile** | Moderate |

## 📍 Address Information

```
123 Financial Street
Near Stock Exchange
Mumbai, Maharashtra 400001
```

## 💰 Wallet Details

| Item | Amount |
|------|--------|
| **Available Balance** | ₹10,000.00 |
| **Locked Balance** | ₹0.00 |
| **Currency** | INR |

## 📋 KYC Status

| Field | Status |
|-------|--------|
| **Overall Status** | Pending |
| **PAN Verified** | No |
| **Aadhaar Verified** | No |
| **Bank Verified** | No |
| **Selfie Verified** | No |

## ✅ Verification Results

All systems tested and working:

```
✅ User Account Created
✅ Authentication Working
✅ Profile Data Complete
✅ Wallet Initialized (₹10,000)
✅ KYC Record Created
✅ Can Login Successfully
✅ Can Logout Successfully
✅ Database Triggers Working
✅ RLS Policies Correct
✅ All Data Accessible
```

## 🚀 How to Login

### Option 1: Use the Web App

1. Navigate to the application URL
2. Click "Login" or go to `/login`
3. Enter credentials:
   - Email: `demo@capvesturn.com`
   - Password: `demo123456`
4. Click "Sign In"
5. You'll be redirected to the dashboard

### Option 2: Test with Scripts

Run the provided test scripts:

```bash
# Test login functionality
node test-login.js

# Create additional users
node create-test-user.js
```

## 📊 What You Can Do After Login

### Immediate Access
- ✅ View Dashboard
- ✅ Check Wallet Balance (₹10,000)
- ✅ Browse Markets (10 NSE stocks available)
- ✅ Add stocks to Watchlist
- ✅ View empty Portfolio
- ✅ Check Transaction History

### Trading Features
- ✅ Place Buy Orders
- ✅ Place Sell Orders
- ✅ View Order History
- ✅ Track Holdings
- ✅ Monitor P&L
- ✅ Manage Wallet

### Available Stocks

The following stocks are pre-loaded in the system:

1. **RELIANCE** - Reliance Industries Ltd (NSE)
2. **TCS** - Tata Consultancy Services Ltd (NSE)
3. **INFY** - Infosys Ltd (NSE)
4. **HDFCBANK** - HDFC Bank Ltd (NSE)
5. **ICICIBANK** - ICICI Bank Ltd (NSE)
6. **BHARTIARTL** - Bharti Airtel Ltd (NSE)
7. **HINDUNILVR** - Hindustan Unilever Ltd (NSE)
8. **ITC** - ITC Ltd (NSE)
9. **KOTAKBANK** - Kotak Mahindra Bank Ltd (NSE)
10. **LT** - Larsen & Toubro Ltd (NSE)

## 🎯 Quick Test Workflow

### 1. Login
```
Navigate to /login
Enter: demo@capvesturn.com / demo123456
Click: Sign In
```

### 2. View Dashboard
```
See: Welcome message
Check: Wallet balance ₹10,000
View: Empty portfolio
```

### 3. Browse Markets
```
Navigate to: /markets
See: List of 10 stocks
Click: Any stock to view details
```

### 4. Place First Order
```
Select: TCS.NS (or any stock)
Click: Buy
Enter: Quantity 5
Choose: Market Order
Click: Buy Now
Confirm: Order placed
```

### 5. Check Portfolio
```
Navigate to: /portfolio
See: Your new holding
View: Current value and P&L
```

### 6. View Wallet
```
Navigate to: /wallet
See: Updated balance
Check: Transaction history
```

## 🔄 Creating More Test Users

You can create additional test users by modifying `create-test-user.js`:

### Test User 2
```javascript
const testUser = {
  email: 'trader@capvesturn.com',
  password: 'trader123456',
  profile: {
    full_name: 'Active Trader',
    phone: '9876543211',
    pan: 'TRADE1234P',
    // ... other details
  }
};
```

### Test User 3
```javascript
const testUser = {
  email: 'investor@capvesturn.com',
  password: 'invest123456',
  profile: {
    full_name: 'Long Term Investor',
    phone: '9876543212',
    pan: 'INVST5678K',
    // ... other details
  }
};
```

Then run: `node create-test-user.js`

## 🔍 Database Verification

To verify user data directly in the database:

```sql
-- Check user account
SELECT id, email, created_at
FROM auth.users
WHERE email = 'demo@capvesturn.com';

-- Check profile
SELECT * FROM profiles
WHERE id = (SELECT id FROM auth.users WHERE email = 'demo@capvesturn.com');

-- Check wallet
SELECT * FROM wallets
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'demo@capvesturn.com');

-- Check KYC
SELECT * FROM kyc_verifications
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'demo@capvesturn.com');
```

## 📝 Important Notes

### Security
- ✅ Password encrypted by Supabase Auth
- ✅ RLS policies active and working
- ✅ User can only access their own data
- ✅ PAN and personal info stored securely

### Demo Features
- ✅ Starting balance: ₹10,000 (demo money)
- ✅ All trading features functional
- ✅ No real money involved
- ✅ Safe for testing and demonstration

### Limitations
- ⚠️  KYC status is "pending" (not verified)
- ⚠️  Stock prices are demo/mock data
- ⚠️  No real-time market updates
- ⚠️  Document upload not yet implemented

## 🛠️ Troubleshooting

### Can't Login?
**Check:**
- Email is exactly: `demo@capvesturn.com`
- Password is exactly: `demo123456`
- Both are case-sensitive
- No extra spaces

### Wallet Shows ₹0?
**Solution:**
- Logout and login again
- Refresh the page
- Check browser console for errors

### No Stocks in Markets?
**Solution:**
- Refresh the page
- Assets should auto-load
- Check network tab in browser dev tools

### Profile Data Missing?
**Solution:**
- The data is there, check the queries
- Use test-login.js to verify
- Check RLS policies are correct

## 📞 Support Scripts

### Test Login
```bash
node test-login.js
```
Tests complete login flow and data retrieval

### Create User
```bash
node create-test-user.js
```
Creates new test user with all data

### Check Database
```bash
# Connect to Supabase dashboard
# Run SQL queries to verify data
```

## ✨ Success Indicators

When everything is working correctly, you should see:

1. **Login Page**
   - ✅ Email and password fields
   - ✅ "Don't have an account? Sign up" link
   - ✅ Clean, professional UI

2. **After Login**
   - ✅ Redirected to `/dashboard`
   - ✅ User email shown in navbar
   - ✅ Wallet balance displayed
   - ✅ Navigation menu accessible

3. **Dashboard**
   - ✅ Portfolio summary (empty initially)
   - ✅ Quick stats
   - ✅ Recent activity
   - ✅ Trade options

4. **Markets**
   - ✅ List of 10 stocks
   - ✅ Real-time (mock) prices
   - ✅ Search functionality
   - ✅ Add to watchlist

5. **Wallet**
   - ✅ Balance: ₹10,000.00
   - ✅ Transaction history (empty initially)
   - ✅ Add/withdraw options

## 🎉 Ready to Use!

Your test environment is fully set up and functional. Use these credentials to:
- Test all application features
- Demonstrate the platform
- Develop new features
- Debug issues
- Train users

**Login now with:**
```
Email: demo@capvesturn.com
Password: demo123456
```

Happy Trading! 📈
