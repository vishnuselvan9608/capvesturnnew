const BROKERAGE_PERCENT = 0.001;
const TAX_PERCENT = 0.0018;

export const tradingService = {
  async validateOrder(
    request: any,
    currentPrice: number,
    availableBalance: number,
    holdingQuantity: number = 0
  ) {
    if (request.quantity <= 0) {
      return { isValid: false, error: 'Quantity must be greater than 0' };
    }

    if (request.side === 'buy') {
      const orderPrice =
        request.orderType === 'market' ? currentPrice : (request.price || currentPrice);
      const totalAmount = orderPrice * request.quantity;
      const brokerage = totalAmount * BROKERAGE_PERCENT;
      const taxes = totalAmount * TAX_PERCENT;
      const netAmount = totalAmount + brokerage + taxes;

      if (netAmount > availableBalance) {
        return { isValid: false, error: 'Insufficient funds' };
      }
    }

    if (request.side === 'sell') {
      if (request.quantity > holdingQuantity) {
        return { isValid: false, error: 'Insufficient shares to sell' };
      }
    }

    if (request.orderType === 'limit' && !request.price) {
      return { isValid: false, error: 'Limit price is required for limit orders' };
    }

    return { isValid: true };
  },

  async placeOrder(request: any, currentPrice: number) {
    const res = await fetch(`/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: request.userId,
        asset_id: request.assetId,
        order_type: request.orderType,
        side: request.side,
        quantity: request.quantity,
        price: request.price,
        stop_price: request.stopPrice,
        filled_quantity: 0,
        status: 'created',
        validity: request.validity || 'day',
      }),
    });

    if (!res.ok) throw new Error('Failed to place order');
    return res.json();
  },

  calculateTotalCost(qty: number, price: number) {
    const totalAmount = qty * price;
    const brokerage = totalAmount * BROKERAGE_PERCENT;
    const taxes = totalAmount * TAX_PERCENT;
    const netAmount = totalAmount + brokerage + taxes;

    return {
      totalAmount,
      brokerage,
      taxes,
      netAmount,
    };
  },

  calculateSaleProceeds(qty: number, price: number) {
    const totalAmount = qty * price;
    const brokerage = totalAmount * BROKERAGE_PERCENT;
    const taxes = totalAmount * TAX_PERCENT;
    const netAmount = totalAmount - brokerage - taxes;

    return {
      totalAmount,
      brokerage,
      taxes,
      netAmount,
    };
  },
};
