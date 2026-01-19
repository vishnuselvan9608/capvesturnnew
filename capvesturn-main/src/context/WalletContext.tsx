import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'; 
import { useAuth } from './AuthContext';

interface Transaction {
  id: string;
  type: 'deposit' | 'withdrawal' | 'trade_buy' | 'trade_sell';
  amount: number;
  description: string;
  created_at: string;
  status: 'pending' | 'completed' | 'failed';
}

interface Wallet {
  balance: number;
  locked_balance: number;
}

interface WalletContextType {
  balance: number;
  lockedBalance: number;
  transactions: Transaction[];
  addFunds: (amount: number, method?: string) => Promise<boolean>;
  withdrawFunds: (amount: number, method?: string, bankDetails?: any) => Promise<boolean>;
  deductForPurchase: (amount: number, stockSymbol: string) => Promise<boolean>;
  addFromSale: (amount: number, stockSymbol: string) => Promise<void>;
  refreshWallet: () => Promise<void>;
  loading: boolean;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);
const API_BASE = "http://localhost:5000/api/wallet"; // Make sure your backend mounts router at /api/wallet

export const WalletProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [balance, setBalance] = useState<number>(0);
  const [lockedBalance, setLockedBalance] = useState<number>(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  // ===== Refresh wallet =====
  const refreshWallet = useCallback(async () => {
    if (!user) {
      setBalance(0);
      setLockedBalance(0);
      setTransactions([]);
      setLoading(false);
      return;
    }

    try {
      const walletRes = await fetch(`${API_BASE}/${user.id}`);
      if (!walletRes.ok) throw new Error(`Wallet API failed: ${walletRes.status}`);
      const walletData: Wallet = await walletRes.json();
      setBalance(walletData?.balance ?? 0);
      setLockedBalance(walletData?.locked_balance ?? 0);

      const txRes = await fetch(`${API_BASE}/${user.id}/transactions`);
      if (!txRes.ok) throw new Error(`Transactions API failed: ${txRes.status}`);
      const txData: Transaction[] = await txRes.json();
      setTransactions(Array.isArray(txData) ? txData : []);
    } catch (err) {
      console.error('Refresh wallet error:', err);
      setBalance(0);
      setLockedBalance(0);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshWallet();
  }, [refreshWallet]);

  // ===== Add funds via Razorpay =====
  const addFunds = useCallback(async (amount: number, method = 'razorpay') => {
    if (!user) return false;
    try {
      // 1️⃣ Create Razorpay order
      const orderRes = await fetch(`${API_BASE}/${user.id}/create-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount }),
      });
      if (!orderRes.ok) throw new Error('Failed to create order');
      const { order, key } = await orderRes.json();

      // 2️⃣ Open Razorpay Checkout
      const options = {
        key,
        amount: order.amount,
        currency: "INR",
        name: "CapvesTurn Wallet",
        description: "Add funds",
        order_id: order.id,
        handler: async function (response: any) {
          // 3️⃣ Verify payment
          const verifyRes = await fetch(`${API_BASE}/${user.id}/verify-payment`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...response,
              method
            }),
          });
          if (!verifyRes.ok) throw new Error("Payment verification failed");
          await refreshWallet();
        },
        prefill: { email: user.email },
        theme: { color: "#3399cc" },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
      return true;
    } catch (err) {
      console.error("Add funds error:", err);
      return false;
    }
  }, [user, refreshWallet]);

  // ===== Withdraw funds =====
  const withdrawFunds = async (amount: number) => {
  if (!user) return false;

  const res = await fetch(`${API_BASE}/${user.id}/withdraw`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount }),
  });

  if (!res.ok) return false;
  await refreshWallet();
  return true;
};


  // ===== Deduct & Add funds for trading =====
  const deductForPurchase = useCallback(async (amount: number, stockSymbol: string) => {
    if (!user || amount <= 0 || amount > balance) return false;
    setBalance(prev => prev - amount);
    return true;
  }, [user, balance]);

  const addFromSale = useCallback(async (amount: number, stockSymbol: string) => {
    setBalance(prev => prev + amount);
  }, []);

  return (
    <WalletContext.Provider
      value={{
        balance,
        lockedBalance,
        transactions,
        addFunds,
        withdrawFunds,
        deductForPurchase,
        addFromSale,
        refreshWallet,
        loading,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) throw new Error('useWallet must be used within WalletProvider');
  return context;
};
