import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { StockQuote } from '../services/api';

interface StockCardProps {
  stock: StockQuote;
  onPress: () => void;
}

export const StockCard: React.FC<StockCardProps> = ({ stock, onPress }) => {
  const isPositive = !stock.change.startsWith('-');

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <View style={styles.stockInfo}>
        <Text style={styles.symbol}>{stock.symbol}</Text>
        {stock.name && <Text style={styles.name}>{stock.name}</Text>}
      </View>
      <View style={styles.priceInfo}>
        <Text style={styles.price}>₹{parseFloat(stock.price).toFixed(2)}</Text>
        <View style={styles.changeContainer}>
          <Icon 
            name={isPositive ? 'trending-up' : 'trending-down'} 
            size={16} 
            color={isPositive ? '#10b981' : '#ef4444'} 
          />
          <Text style={[styles.change, { color: isPositive ? '#10b981' : '#ef4444' }]}>
            {stock.change} ({stock.changePercent})
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  stockInfo: {
    flex: 1,
  },
  symbol: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  name: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  priceInfo: {
    alignItems: 'flex-end',
  },
  price: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  changeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  change: {
    fontSize: 14,
    marginLeft: 4,
  },
});