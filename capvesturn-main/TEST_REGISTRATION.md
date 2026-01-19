# Test User Registration Guide

## How to Test the Complete KYC Registration Flow

### Step 1: Access the Signup Page
1. Navigate to the application in your browser
2. On the login page, click "Don't have an account? Sign up"
3. You'll be redirected to `/signup` with the KYC multi-step form

### Step 2: Complete Account Creation (Step 1/3)
Fill in the following details:
- **Email**: test@example.com
- **Password**: password123
- **Confirm Password**: password123

Click "Next" to proceed.

### Step 3: Personal Information (Step 2/3)
Provide your personal details:
- **Full Name**: John Doe
- **Phone Number**: 9876543210
- **Date of Birth**: Select any date (e.g., 1990-01-01)
- **Risk Profile**: Choose one (Conservative/Moderate/Aggressive)

Click "Next" to proceed.

### Step 4: KYC Details (Step 3/3)
Complete your KYC information:
- **PAN Card Number**: ABCDE1234F (10 characters)
- **Address Line 1**: 123 Main Street, Apartment 4B
- **Address Line 2**: Near Central Park (optional)
- **City**: Mumbai
- **State**: Maharashtra
- **Pincode**: 400001 (6 digits)

Click "Complete Registration" to finish.

### Step 5: Success
Upon successful registration:
- You'll see a success message with a checkmark
- Your account will have:
  - ✓ Profile created with your details
  - ✓ KYC record initialized (status: pending)
  - ✓ Wallet created with ₹10,000 demo balance
  - ✓ Empty watchlist and portfolio
- Click "Go to Dashboard" to start using the platform

## Sample Test Credentials

### Test User 1
```
Email: demo1@capvesturn.com
Password: demo123456
Name: Demo User One
Phone: 9876543210
PAN: ABCDE1234F
DOB: 1990-05-15
City: Mumbai
State: Maharashtra
Pincode: 400001
```

### Test User 2
```
Email: demo2@capvesturn.com
Password: demo123456
Name: Demo User Two
Phone: 9876543211
PAN: FGHIJ5678K
DOB: 1985-08-20
City: Delhi
State: Delhi
Pincode: 110001
```

### Test User 3
```
Email: demo3@capvesturn.com
Password: demo123456
Name: Demo User Three
Phone: 9876543212
PAN: KLMNO9012P
DOB: 1995-03-10
City: Bangalore
State: Karnataka
Pincode: 560001
```

## What Happens Behind the Scenes

### Database Operations
1. **User Creation** (`auth.users`)
   - Supabase Auth creates the user account

2. **Profile Creation** (`profiles`)
   - Automatic trigger creates profile record
   - Updates with full name, phone, PAN, DOB, address, risk profile

3. **Wallet Creation** (`wallets`)
   - Automatic trigger creates wallet
   - Initial balance: ₹10,000
   - Locked balance: ₹0

4. **KYC Record** (`kyc_verifications`)
   - Automatic trigger creates KYC verification record
   - Status: "pending"
   - All verification flags set to false

### Validation Rules
- **Email**: Must be valid email format
- **Password**: Minimum 6 characters
- **Phone**: Minimum 10 digits
- **PAN**: Exactly 10 characters (uppercase)
- **Pincode**: Exactly 6 digits
- **Date of Birth**: Must select a date
- All required fields must be filled

## Testing the Login Flow

After registration, you can:

1. **Logout** from the dashboard
2. **Navigate to** `/login`
3. **Login with**:
   - Email: Your registered email
   - Password: Your registered password
4. **Access** all platform features

## Verifying Registration Success

Check these in the dashboard:
- ✓ Wallet shows ₹10,000 balance
- ✓ User email displayed in navbar
- ✓ Portfolio is empty (ready for trading)
- ✓ Watchlist is empty (ready to add stocks)
- ✓ Markets show available stocks from NSE

## Troubleshooting

### Error: "Database error saving new user"
- Check Supabase connection
- Verify database triggers are created
- Check browser console for detailed errors

### Error: "All fields are required"
- Ensure all mandatory fields are filled
- Check field validation requirements

### Error: "Passwords do not match"
- Verify password and confirm password are identical

### Error: "PAN must be 10 characters"
- PAN format: 5 letters + 4 digits + 1 letter
- Example: ABCDE1234F

## Next Steps After Registration

1. **Explore Markets**: View available stocks
2. **Add to Watchlist**: Track your favorite stocks
3. **Add Funds**: Deposit more money (demo)
4. **Place Orders**: Buy/sell stocks
5. **View Portfolio**: Track your holdings
6. **Check P&L**: Monitor profits/losses

## KYC Verification Status

The KYC status starts as "pending". In a production environment:
- Admin would review submitted documents
- System would verify PAN with government APIs
- User would be notified of verification status
- Full trading access granted after verification

For this demo:
- All users can trade immediately
- KYC verification is tracked but not enforced
- ₹10,000 demo balance provided for testing
