export interface Transaction {
  id: string;
  type: "credit" | "debit";
  amount: number;
  description: string;
  created_at: string;
  status?: "processing" | "completed" | "failed";
}

export interface Wallet {
  balance: number;
  locked_balance: number;
}
