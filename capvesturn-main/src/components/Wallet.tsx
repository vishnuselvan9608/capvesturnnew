import React, { useState } from 'react';
import { Wallet as WalletIcon, CreditCard, Building2, ArrowUpRight, ArrowDownRight, X } from 'lucide-react';
import { useWallet } from '../context/WalletContext';

interface TransactionModalProps {
  type: 'add' | 'withdraw';
  onClose: () => void;
  onSubmit: (amount: number, method: string) => void;
}

interface Transaction {
  id: string;
  type: string;
  amount: number;
  description: string;
  created_at: string;
  status: string;
}

const TransactionModal: React.FC<TransactionModalProps> = ({ type, onClose, onSubmit }) => {
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('');
  const [error, setError] = useState('');
  const { balance } = useWallet();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const numAmount = Number(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    if (type === 'withdraw' && numAmount > balance) {
      setError('Insufficient funds');
      return;
    }

    if (amount && method) {
  onSubmit(numAmount, method); // parent will close modal
}

  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold">
            {type === 'add' ? 'Add Funds' : 'Withdraw Funds'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Amount (₹)
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setError('');
              }}
              min="1"
              step="0.01"
              required
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter amount"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Payment Method
            </label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              required
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select a method</option>
              {type === 'add' ? (
                <>
                  <option value="upi">UPI</option>
                  <option value="netbanking">Net Banking</option>
                  <option value="card">Credit/Debit Card</option>
                </>
              ) : (
                <>
                  <option value="bank">Bank Account</option>
                  <option value="upi">UPI</option>
                </>
              )}
            </select>
          </div>

          {error && (
            <p className="text-sm text-red-600">{error}</p>
          )}

          <button
            type="submit"
            className="w-full py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
          >
            {type === 'add' ? 'Add Funds' : 'Withdraw'}
          </button>
        </form>
      </div>
    </div>
  );
};

const Wallet = () => {
  const [showModal, setShowModal] = useState<'add' | 'withdraw' | null>(null);
  const { balance, transactions, addFunds, withdrawFunds } = useWallet();

const handleTransaction = async (amount: number, method: string) => {
  let success: boolean = false;
  
  if (showModal === 'add') {
    success = await addFunds(amount, method);
    if (!success) alert("Failed to add funds");
  } else if (showModal === 'withdraw') {
    success = await withdrawFunds(amount); // Assuming withdrawFunds also returns a boolean indicating success
    if (!success) alert("Failed to withdraw funds");
  }
  
  setShowModal(null); // close modal only after completion
};



  const formatAmount = (amount: number | string): string => {
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    return isNaN(numAmount) ? '0.00' : numAmount.toFixed(2);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 text-sm">Available Balance</h3>
            <WalletIcon className="h-5 w-5 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">₹{formatAmount(balance)}</p>
          <div className="mt-4 flex space-x-4">
            <button
              onClick={() => setShowModal('add')}
              className="flex-1 py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm"
            >
              Add Funds
            </button>
            <button
              onClick={() => setShowModal('withdraw')}
              className="flex-1 py-2 px-4 bg-white text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 font-medium text-sm"
            >
              Withdraw
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-xl font-semibold mb-6">Recent Transactions</h2>
        <div className="space-y-4">
          {transactions.map((transaction: Transaction) => (
            <div
              key={transaction.id}
              className="flex items-center justify-between p-4 border rounded-lg"
            >
              <div className="flex items-center space-x-3">
                {transaction.type === 'credit' ? (
                  <ArrowUpRight className="h-5 w-5 text-green-500" />
                ) : (
                  <ArrowDownRight className="h-5 w-5 text-red-500" />
                )}
                <div>
                  <p className="font-medium">{transaction.description}</p>
                  <div className="flex items-center space-x-2">
                    <p className="text-sm text-gray-500">{new Date(transaction.created_at).toLocaleDateString()}</p>
                    {transaction.status === 'processing' && (
                      <span className="px-2 py-0.5 text-xs bg-yellow-100 text-yellow-800 rounded-full">
                        Processing
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <p
                className={`font-medium ${
                  transaction.type === 'credit'
                    ? 'text-green-600'
                    : 'text-red-600'
                }`}
              >
                {transaction.type === 'credit' ? '+' : '-'}
                ₹{formatAmount(transaction.amount)}
              </p>
            </div>
          ))}
          {transactions.length === 0 && (
            <p className="text-center text-gray-500">No transactions yet</p>
          )}
        </div>
      </div>

      {showModal && (
        <TransactionModal
          type={showModal}
          onClose={() => setShowModal(null)}
          onSubmit={handleTransaction}
        />
      )}
    </div>
  );
};

export default Wallet;