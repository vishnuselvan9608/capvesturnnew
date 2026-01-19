import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  User,
  Phone,
  Calendar,
  CreditCard,
  MapPin,
  CheckCircle
} from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';

type Step = 'account' | 'personal' | 'kyc' | 'complete';

interface FormData {
  email: string;
  password: string;
  confirmPassword: string;
  fullName: string;
  phone: string;
  dateOfBirth: string;
  pan: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pincode: string;
  riskProfile: 'conservative' | 'moderate' | 'aggressive';
}

const KYCSignup: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<Step>('account');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { signup } = useAuth();

  const [formData, setFormData] = useState<FormData>({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    phone: '',
    dateOfBirth: '',
    pan: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    riskProfile: 'moderate',
  });

  const updateField = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError('');
  };

  // ---------------- Validation ----------------
  const validateAccountStep = () => {
    if (!formData.email || !formData.password || !formData.confirmPassword) {
      setError('All fields are required');
      return false;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    return true;
  };

  const validatePersonalStep = () => {
    if (!formData.fullName || !formData.phone || !formData.dateOfBirth) {
      setError('All fields are required');
      return false;
    }
    if (formData.phone.length < 10) {
      setError('Please enter a valid phone number');
      return false;
    }
    return true;
  };

  const validateKYCStep = () => {
    if (!formData.pan || !formData.addressLine1 || !formData.city ||
      !formData.state || !formData.pincode) {
      setError('All required fields must be filled');
      return false;
    }
    if (formData.pan.length !== 10) {
      setError('PAN must be 10 characters');
      return false;
    }
    if (formData.pincode.length !== 6) {
      setError('Pincode must be 6 digits');
      return false;
    }
    return true;
  };

  // ---------------- Navigation ----------------
  const handleNext = async () => {
    setError('');
    if (currentStep === 'account') {
      if (!validateAccountStep()) return;
      setCurrentStep('personal');
    } else if (currentStep === 'personal') {
      if (!validatePersonalStep()) return;
      setCurrentStep('kyc');
    } else if (currentStep === 'kyc') {
      if (!validateKYCStep()) return;
      await handleSubmit();
    }
  };

  const handleBack = () => {
    if (currentStep === 'personal') setCurrentStep('account');
    else if (currentStep === 'kyc') setCurrentStep('personal');
  };

  // ---------------- Submit ----------------
 const handleSubmit = async () => {
  setLoading(true);
  setError('');
  
  // Format the dateOfBirth to remove time zone and only keep the date (YYYY-MM-DD)
  if (formData.dateOfBirth) {
    const formattedDateOfBirth = new Date(formData.dateOfBirth).toISOString().split('T')[0]; // '2026-01-10'
    formData.dateOfBirth = formattedDateOfBirth;
  }

  try {
    await signup({
      email: formData.email,
      password: formData.password,
      fullName: formData.fullName,
      phone: formData.phone,
      dateOfBirth: formData.dateOfBirth, // This now contains only the date part
      pan: formData.pan,
      addressLine1: formData.addressLine1,
      addressLine2: formData.addressLine2,
      city: formData.city,
      state: formData.state,
      pincode: formData.pincode,
      riskProfile: formData.riskProfile
    });
    setCurrentStep('complete');
  } catch (err: any) {
    console.error('Signup error:', err);
    setError(err.message || 'An error occurred during registration');
  } finally {
    setLoading(false);
  }
};


  // ---------------- Render Complete ----------------
  const renderCompleteStep = () => (
    <div className="text-center py-8">
      <div className="flex justify-center mb-6">
        <div className="rounded-full bg-green-100 p-4">
          <CheckCircle className="h-16 w-16 text-green-600" />
        </div>
      </div>
      <h2 className="text-3xl font-bold text-gray-900 mb-4">Registration Complete!</h2>
      <p className="text-gray-600 mb-2">Your account has been created successfully.</p>
      <p className="text-gray-600 mb-8">KYC verification is pending. You can start exploring the platform.</p>
      <button
        onClick={() => navigate('/dashboard')}
        className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors font-medium"
      >
        Go to Dashboard
      </button>
    </div>
  );

  // ---------------- Render Step ----------------
  if (currentStep === 'complete') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8">
          <div className="flex justify-center mb-6"><Logo size="lg" /></div>
          {renderCompleteStep()}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-2xl w-full bg-white rounded-xl shadow-lg p-8">
        <div className="flex justify-center mb-6"><Logo size="lg" /></div>

        {/* Step Indicator */}
        <div className="mb-8 flex items-center justify-between">
          {['account', 'personal', 'kyc'].map((step, index) => (
            <div key={step} className="flex-1 flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  index <= ['account', 'personal', 'kyc'].indexOf(currentStep)
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-600'
                }`}
              >
                {index < ['account', 'personal', 'kyc'].indexOf(currentStep)
                  ? <CheckCircle className="h-5 w-5" />
                  : <span>{index + 1}</span>}
              </div>
            </div>
          ))}
        </div>

        {/* Step Content */}
        <div className="mb-6 space-y-4">
          {currentStep === 'account' && (
            <>
              <h2 className="text-2xl font-bold text-gray-900 text-center mb-6">Create Account</h2>
              <input type="email" placeholder="Email" value={formData.email} onChange={(e) => updateField('email', e.target.value)} className="w-full border p-2 rounded" />
              <input type="password" placeholder="Password" value={formData.password} onChange={(e) => updateField('password', e.target.value)} className="w-full border p-2 rounded" />
              <input type="password" placeholder="Confirm Password" value={formData.confirmPassword} onChange={(e) => updateField('confirmPassword', e.target.value)} className="w-full border p-2 rounded" />
            </>
          )}
          {currentStep === 'personal' && (
            <>
              <h2 className="text-2xl font-bold text-gray-900 text-center mb-6">Personal Info</h2>
              <input type="text" placeholder="Full Name" value={formData.fullName} onChange={(e) => updateField('fullName', e.target.value)} className="w-full border p-2 rounded" />
              <input type="text" placeholder="Phone" value={formData.phone} onChange={(e) => updateField('phone', e.target.value)} className="w-full border p-2 rounded" />
              <input type="date" placeholder="Date of Birth" value={formData.dateOfBirth} onChange={(e) => updateField('dateOfBirth', e.target.value)} className="w-full border p-2 rounded" />
            </>
          )}
          {currentStep === 'kyc' && (
            <>
              <h2 className="text-2xl font-bold text-gray-900 text-center mb-6">KYC Info</h2>
              <input type="text" placeholder="PAN" value={formData.pan} onChange={(e) => updateField('pan', e.target.value)} className="w-full border p-2 rounded" />
              <input type="text" placeholder="Address Line 1" value={formData.addressLine1} onChange={(e) => updateField('addressLine1', e.target.value)} className="w-full border p-2 rounded" />
              <input type="text" placeholder="Address Line 2" value={formData.addressLine2} onChange={(e) => updateField('addressLine2', e.target.value)} className="w-full border p-2 rounded" />
              <input type="text" placeholder="City" value={formData.city} onChange={(e) => updateField('city', e.target.value)} className="w-full border p-2 rounded" />
              <input type="text" placeholder="State" value={formData.state} onChange={(e) => updateField('state', e.target.value)} className="w-full border p-2 rounded" />
              <input type="text" placeholder="Pincode" value={formData.pincode} onChange={(e) => updateField('pincode', e.target.value)} className="w-full border p-2 rounded" />
            </>
          )}
        </div>

        {/* Error */}
        {error && <div className="mb-4 text-red-600">{error}</div>}

        {/* Navigation Buttons */}
        <div className="flex gap-4">
          {currentStep !== 'account' && (
            <button onClick={handleBack} disabled={loading} className="flex-1 border py-2 rounded">Back</button>
          )}
          <button onClick={handleNext} disabled={loading} className="flex-1 bg-blue-600 text-white py-2 rounded">
            {loading ? 'Processing...' : currentStep === 'kyc' ? 'Complete Registration' : 'Next'}
          </button>
        </div>

        <div className="mt-4 text-center">
          <button onClick={() => navigate('/login')} className="text-blue-600 hover:text-blue-500 text-sm">
            Already have an account? Sign in
          </button>
        </div>
      </div>
    </div>
  );
};

export default KYCSignup;
