import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';

const mockStocks = [
  { symbol: 'RELIANCE.NS', name: 'Reliance Industries', price: '2890.45', change: '+34.20', changePercent: '+1.18%' },
  { symbol: 'TCS.NS', name: 'Tata Consultancy Services', price: '3756.80', change: '-23.45', changePercent: '-0.62%' },
  { symbol: 'HDFCBANK.NS', name: 'HDFC Bank', price: '1678.90', change: '+12.45', changePercent: '+0.75%' },
  { symbol: 'INFY.NS', name: 'Infosys', price: '1567.30', change: '-8.90', changePercent: '-0.56%' },
  { symbol: 'ICICIBANK.NS', name: 'ICICI Bank', price: '987.65', change: '+5.60', changePercent: '+0.57%' },
];

export default function Markets() {
  const [searchQuery, setSearchQuery] = useState('');

  const renderStockItem = ({ item }) => {
    const isPositive = !item.change.startsWith('-');
    
    return (
      <TouchableOpacity style={styles.stockItem}>
        <View style={styles.stockInfo}>
          <Text style={styles.stockSymbol}>{item.symbol}</Text>
          <Text style={styles.stockName}>{item.name}</Text>
        </View>
        <View style={styles.priceInfo}>
          <Text style={styles.stockPrice}>₹{item.price}</Text>
          <View style={styles.changeContainer}>
            <Icon 
              name={isPositive ? 'trending-up' : 'trending-down'} 
              size={16} 
              color={isPositive ? '#10b981' : '#ef4444'} 
            />
            <Text style={[styles.changeText, { color: isPositive ? '#10b981' : '#ef4444' }]}>
              {item.change} ({item.changePercent})
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <Icon name="search" size={20} color="#9ca3af" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search stocks..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>
      <FlatList
        data={mockStocks}
        renderItem={renderStockItem}
        keyExtractor={item => item.symbol}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    margin: 16,
    paddingHorizontal: 12,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
  },
  stockItem: {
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
  stockSymbol: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  stockName: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  priceInfo: {
    alignItems: 'flex-end',
  },
  stockPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  changeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  changeText: {
    fontSize: 14,
    marginLeft: 4,
  },
});