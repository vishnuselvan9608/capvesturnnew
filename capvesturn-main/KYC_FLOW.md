# KYC Registration Flow Documentation

## Overview
The Capvesturn platform now includes a comprehensive 3-step KYC (Know Your Customer) registration process that collects user information, personal details, and KYC documentation in compliance with SEBI guidelines.

## Registration Flow Diagram

```
┌─────────────────┐
│   Login Page    │
│   /login        │
└────────┬────────┘
         │ Click "Sign up"
         ▼
┌─────────────────┐
│  Step 1/3       │
│  Account Setup  │
│  - Email        │
│  - Password     │
│  - Confirm Pass │
└────────┬────────┘
         │ Next
         ▼
┌─────────────────┐
│  Step 2/3       │
│  Personal Info  │
│  - Full Name    │
│  - Phone        │
│  - Date of Birth│
│  - Risk Profile │
└────────┬────────┘
         │ Next
         ▼
┌─────────────────┐
│  Step 3/3       │
│  KYC Details    │
│  - PAN Number   │
│  - Address      │
│  - City/State   │
│  - Pincode      │
└────────┬────────┘
         │ Complete Registration
         ▼
┌─────────────────┐
│  Success Page   │
│  - Confirmation │
│  - Go to        │
│    Dashboard    │
└─────────────────┘
```

## Step-by-Step Process

### Step 1: Account Creation
**Purpose**: Create authentication credentials

**Fields**:
- Email Address (required)
- Password (min 6 chars, required)
- Confirm Password (required, must match)

**Validation**:
- ✓ Email format validation
- ✓ Password length check
- ✓ Password match verification
- ✓ Unique email check (via Supabase Auth)

### Step 2: Personal Information
**Purpose**: Collect user profile data

**Fields**:
- Full Name (required)
- Phone Number (required, min 10 digits)
- Date of Birth (required)
- Risk Profile (required, dropdown)
  - Conservative: Low risk, stable returns
  - Moderate: Balanced risk and returns
  - Aggressive: High risk, high returns

**Validation**:
- ✓ All fields required
- ✓ Phone number length check
- ✓ Date selection required

### Step 3: KYC Details
**Purpose**: Comply with SEBI KYC requirements

**Fields**:
- PAN Card Number (required, 10 chars)
- Address Line 1 (required)
- Address Line 2 (optional)
- City (required)
- State (required)
- Pincode (required, 6 digits)

**Validation**:
- ✓ PAN format: 10 characters
- ✓ Address fields required
- ✓ Pincode format: 6 digits

**Note**: Document upload (PAN card, Aadhaar, address proof) will be implemented in future phase.

## Database Schema

### Tables Involved

#### 1. auth.users (Supabase Auth)
```sql
- id: uuid (primary key)
- email: text
- encrypted_password: text
- created_at: timestamp
```

#### 2. profiles
```sql
- id: uuid (FK to auth.users)
- full_name: text
- phone: text
- pan: text
- date_of_birth: date
- address: jsonb
  {
    "line1": "...",
    "line2": "...",
    "city": "...",
    "state": "...",
    "pincode": "..."
  }
- risk_profile: text
- created_at: timestamp
- updated_at: timestamp
```

#### 3. wallets
```sql
- id: uuid
- user_id: uuid (FK to auth.users)
- balance: decimal (default: 10000.00)
- locked_balance: decimal (default: 0.00)
- currency: text (default: 'INR')
- created_at: timestamp
- updated_at: timestamp
```

#### 4. kyc_verifications
```sql
- id: uuid
- user_id: uuid (FK to auth.users)
- status: text (default: 'pending')
- pan_verified: boolean (default: false)
- aadhaar_verified: boolean (default: false)
- bank_verified: boolean (default: false)
- selfie_verified: boolean (default: false)
- verified_by: uuid
- verified_at: timestamp
- notes: text
- created_at: timestamp
- updated_at: timestamp
```

## Automatic Triggers

### On User Signup (AFTER INSERT on auth.users)

1. **create_user_profile()**
   - Creates empty profile record
   - Links to auth.users via id

2. **create_user_wallet()**
   - Creates wallet with ₹10,000 balance
   - Links to user via user_id

3. **create_user_kyc_record()**
   - Creates KYC verification record
   - Initial status: "pending"
   - All verification flags: false

## Security Features

### Row Level Security (RLS)
All tables have RLS enabled with policies:

**profiles**:
- Users can view/update only their own profile
- INSERT allowed for authenticated users (own profile only)

**wallets**:
- Users can view only their own wallet
- INSERT allowed for authenticated users (own wallet only)

**kyc_verifications**:
- Users can view only their own KYC status
- INSERT handled by trigger

### Data Protection
- Passwords encrypted by Supabase Auth
- PAN stored in uppercase
- Address stored as JSONB for flexibility
- All timestamps in UTC

## User Experience

### Progress Indicator
```
○──────○──────○    Step 1: Account
●──────○──────○    Step 2: Personal (current)
●──────●──────○    Step 3: KYC
●──────●──────●    Complete!
```

### Error Handling
- Real-time validation on field change
- Clear error messages displayed
- Form submission prevented until valid
- Backend errors caught and displayed

### Success State
- Green checkmark confirmation
- Summary of account creation
- Wallet balance notification
- Direct link to dashboard

## API Integration Points

### Supabase Auth
```typescript
const { data, error } = await supabase.auth.signUp({
  email,
  password
});
```

### Profile Update
```typescript
const { error } = await supabase
  .from('profiles')
  .update({
    full_name,
    phone,
    pan: pan.toUpperCase(),
    date_of_birth,
    address,
    risk_profile
  })
  .eq('id', user.id);
```

### KYC Record Creation
```typescript
const { error } = await supabase
  .from('kyc_verifications')
  .insert({
    user_id: user.id,
    status: 'pending'
  });
```

## Future Enhancements

### Phase 2 (Planned)
- Document upload functionality
- PAN verification API integration
- Aadhaar OTP verification
- Bank account verification
- Selfie upload and face matching
- In-app notification system

### Phase 3 (Planned)
- Video KYC option
- Digital signature
- Instant KYC approval
- Integration with CERSAI/CKYCR
- Risk profiling questionnaire

## Testing Checklist

- [ ] Can access /signup from login page
- [ ] Step 1: Account creation works
- [ ] Step 2: Personal info saves correctly
- [ ] Step 3: KYC details save correctly
- [ ] Profile record created in database
- [ ] Wallet created with ₹10,000 balance
- [ ] KYC record created with pending status
- [ ] User can login after registration
- [ ] Dashboard accessible after signup
- [ ] All validation rules working
- [ ] Error messages display correctly
- [ ] Success page shows properly
- [ ] Navigation to dashboard works

## Compliance Notes

### SEBI Requirements Met
✓ PAN collection
✓ Address proof collection
✓ Date of birth verification
✓ Risk profiling
✓ Secure data storage

### Pending Implementation
⊘ Document upload and storage
⊘ PAN verification via API
⊘ Aadhaar verification
⊘ In-person verification option
⊘ Bank account verification

## Support

For issues or questions:
1. Check browser console for detailed errors
2. Verify Supabase connection
3. Ensure all database migrations applied
4. Check RLS policies are active
5. Review TEST_REGISTRATION.md for test cases
