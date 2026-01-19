// Script to create a test user in Supabase
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '.env') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase credentials in .env file');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const testUser = {
  email: 'demo@capvesturn.com',
  password: 'demo123456',
  profile: {
    full_name: 'Demo User',
    phone: '9876543210',
    pan: 'DEMOP1234T',
    date_of_birth: '1990-05-15',
    address: {
      line1: '123 Financial Street',
      line2: 'Near Stock Exchange',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400001'
    },
    risk_profile: 'moderate'
  }
};

async function createTestUser() {
  console.log('🚀 Creating test user...\n');
  console.log('Test User Details:');
  console.log('==================');
  console.log(`Email: ${testUser.email}`);
  console.log(`Password: ${testUser.password}`);
  console.log(`Name: ${testUser.profile.full_name}`);
  console.log(`Phone: ${testUser.profile.phone}`);
  console.log(`PAN: ${testUser.profile.pan}`);
  console.log(`DOB: ${testUser.profile.date_of_birth}`);
  console.log(`City: ${testUser.profile.address.city}`);
  console.log(`Risk Profile: ${testUser.profile.risk_profile}\n`);

  try {
    // Step 1: Sign up the user
    console.log('📝 Step 1: Creating user account...');
    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email: testUser.email,
      password: testUser.password,
    });

    if (signUpError) {
      if (signUpError.message.includes('already registered')) {
        console.log('⚠️  User already exists. Trying to login instead...\n');

        const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
          email: testUser.email,
          password: testUser.password,
        });

        if (signInError) {
          throw new Error(`Login failed: ${signInError.message}`);
        }

        console.log('✅ Successfully logged in with existing user\n');
        return signInData.user;
      }
      throw signUpError;
    }

    const user = signUpData.user;
    if (!user) {
      throw new Error('User creation failed - no user returned');
    }

    console.log('✅ User account created successfully');
    console.log(`   User ID: ${user.id}\n`);

    // Step 2: Update profile with detailed information
    console.log('📝 Step 2: Updating profile information...');
    const { error: profileError } = await supabase
      .from('profiles')
      .update({
        full_name: testUser.profile.full_name,
        phone: testUser.profile.phone,
        pan: testUser.profile.pan,
        date_of_birth: testUser.profile.date_of_birth,
        address: testUser.profile.address,
        risk_profile: testUser.profile.risk_profile,
        updated_at: new Date().toISOString()
      })
      .eq('id', user.id);

    if (profileError) {
      console.log('⚠️  Profile update failed:', profileError.message);
    } else {
      console.log('✅ Profile updated successfully\n');
    }

    // Step 3: Verify wallet was created
    console.log('📝 Step 3: Verifying wallet creation...');
    const { data: wallet, error: walletError } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (walletError) {
      console.log('⚠️  Wallet verification failed:', walletError.message);
    } else {
      console.log('✅ Wallet verified successfully');
      console.log(`   Balance: ₹${wallet.balance}`);
      console.log(`   Locked: ₹${wallet.locked_balance}\n`);
    }

    // Step 4: Verify KYC record was created
    console.log('📝 Step 4: Verifying KYC record...');
    const { data: kyc, error: kycError } = await supabase
      .from('kyc_verifications')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (kycError) {
      console.log('⚠️  KYC verification failed:', kycError.message);
    } else {
      console.log('✅ KYC record verified successfully');
      console.log(`   Status: ${kyc.status}\n`);
    }

    console.log('🎉 Test user created successfully!\n');
    console.log('=================================');
    console.log('Login Credentials:');
    console.log('=================================');
    console.log(`Email: ${testUser.email}`);
    console.log(`Password: ${testUser.password}`);
    console.log('=================================\n');

    return user;

  } catch (error) {
    console.error('❌ Error creating test user:', error.message);
    process.exit(1);
  }
}

// Run the script
createTestUser()
  .then(() => {
    console.log('✅ Script completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Script failed:', error);
    process.exit(1);
  });
