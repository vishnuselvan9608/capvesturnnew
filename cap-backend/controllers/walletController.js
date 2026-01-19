export const getWallet = (req, res) => {
  res.json({
    balance: 50000.75,
    currency: 'INR',
    lastTransaction: {
      type: 'Deposit',
      amount: 10000,
      date: '2025-12-28'
    }
  });
};
