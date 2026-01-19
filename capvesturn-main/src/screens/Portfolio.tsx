import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';

const mockHoldings = [
  { symbol: 'RELIANCE.NS', quantity: 10, avgPrice: 2450.75, ltp: 2567.30, pnl: 1165.50, pnlPercent: 4.76 },
  { symbol: 'HDFCBANK.NS', quantity: 15, avgPrice: 1575.25, ltp: 1498.60, pnl: -1149.75, pnlPercent: -4.86 },
];

export default function Portfolio() {
  const totalInvestment = mockHoldings.reduce((sum, holding) => sum + (holding.avgPrice * holding.quantity), 0);
  const currentValue = mockHoldings.reduce((sum, holding) => sum + (holding.ltp * holding.quantity), 0);
  const totalPnL = currentValue - totalInvestment;
  const totalPnLPercent = (totalPnL / totalInvestment) * 100;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Portfolio Value</Text>
        <Text style={styles.summaryValue}>₹{currentValue.toFixed(2)}</Text>
        <View style={styles.pnlContainer}>
          <Icon 
            name={totalPnL >= 0 ? 'trending-up' : 'trending-down'} 
            size={16} 
            color={totalPnL >= 0 ? '#10b981' : '#ef4444'} 
          />
          <Text style={[styles.pnlText, { color: totalPnL >= 0 ? '#10b981' : '#ef4444' }]}>
            {totalPnL >= 0 ? '+' : ''}₹{totalPnL.toFixed(2)} ({totalPnLPercent.toFixed(2)}%)
          </Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Your Holdings</Text>
      {mockHoldings.map((holding) => (
        <View key={holding.symbol} style={styles.holdingCard}>
          <View style={styles.holdingHeader}>
            <Text style={styles.holdingSymbol}>{holding.symbol}</Text>
            <Text style={[
              styles.holdingPnL,
              { color: holding.pnl >= 0 ? '#10b981' : '#ef4444' }
            ]}>
              {holding.pnl >= 0 ? '+' : ''}₹{holding.pnl.toFixed(2)}
            </Text>
          </View>
          <View style={styles.holdingDetails}>
            <View style={styles.detailColumn}>
              <Text style={styles.detailLabel}>Qty</Text>
              <Text style={styles.detailValue}>{holding.quantity}</Text>
            </View>
            <View style={styles.detailColumn}>
              <Text style={styles.detailLabel}>Avg</Text>
              <Text style={styles.detailValue}>₹{holding.avgPrice.toFixed(2)}</Text>
            </View>
            <View style={styles.detailColumn}>
              <Text style={styles.detailLabel}>LTP</Text>
              <Text style={styles.detailValue}>₹{holding.ltp.toFixed(2)}</Text>
            </View>
            <View style={styles.detailColumn}>
              <Text style={styles.detailLabel}>P&L%</Text>
              <Text style={[
                styles.detailValue,
                { color: holding.pnlPercent >= 0 ? '#10b981' : '#ef4444' }
              ]}>
                {holding.pnlPercent >= 0 ? '+' : ''}{holding.pnlPercent.toFixed(2)}%
              </Text>
            </View>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  summaryCard: {
    backgroundColor: '#ffffff',
    margin: 16,
    padding: 16,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  summaryTitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginTop: 4,
  },
  pnlContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  pnlText: {
    fontSize: 14,
    marginLeft: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 12,
  },
  holdingCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 16,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  holdingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  holdingSymbol: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  holdingPnL: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  holdingDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailColumn: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 14,
    color: '#1f2937',
  },
});