import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';

// Define the stock item type
interface StockItem {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
}

export default function Markets() {
  const [stocks, setStocks] = useState<StockItem[]>([]); // Type the state with StockItem
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch live stocks from backend
  const fetchStocks = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/markets'); // Replace with your backend URL
      const data = await res.json();
      setStocks(data);
    } catch (err) {
      console.error('Error fetching stocks:', err);
    }
  };

  useEffect(() => {
    fetchStocks();
    const interval = setInterval(fetchStocks, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const renderStockItem = ({ item }: { item: StockItem }) => { // Type the 'item' prop
    const isPositive = item.change >= 0;

    return (
      <TouchableOpacity style={styles.stockItem}>
        <View style={styles.stockInfo}>
          <Text style={styles.stockSymbol}>{item.symbol}</Text>
          <Text style={styles.stockName}>{item.name}</Text>
        </View>
        <View style={styles.priceInfo}>
          <Text style={styles.stockPrice}>₹{item.price.toFixed(2)}</Text>
          <View style={styles.changeContainer}>
            <Icon 
              name={isPositive ? 'trending-up' : 'trending-down'} 
              size={16} 
              color={isPositive ? '#10b981' : '#ef4444'} 
            />
            <Text style={[styles.changeText, { color: isPositive ? '#10b981' : '#ef4444' }]}>{item.change.toFixed(2)} ({item.changePercent.toFixed(2)}%)</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const filteredStocks = stocks.filter(stock => 
    stock.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
    stock.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Icon name="search" size={20} color="#9ca3af" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search stocks..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Stock List */}
      <FlatList
        data={filteredStocks}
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
    backgroundColor: '#f3f4f6' 
  },
  searchContainer: {
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#fff', 
    margin: 16,
    paddingHorizontal: 12, 
    borderRadius: 8, 
    elevation: 2, 
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 }, 
    shadowOpacity: 0.1, 
    shadowRadius: 2
  },
  searchIcon: { 
    marginRight: 8 
  },
  searchInput: { 
    flex: 1, 
    paddingVertical: 12, 
    fontSize: 16 
  },
  stockItem: {
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    backgroundColor: '#fff',
    padding: 16, 
    marginHorizontal: 16, 
    marginBottom: 8, 
    borderRadius: 8,
    elevation: 2, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1, 
    shadowRadius: 2
  },
  stockInfo: { 
    flex: 1 
  },
  stockSymbol: { 
    fontSize: 16, 
    fontWeight: 'bold', 
    color: '#1f2937' 
  },
  stockName: { 
    fontSize: 14, 
    color: '#6b7280', 
    marginTop: 2 
  },
  priceInfo: { 
    alignItems: 'flex-end' 
  },
  stockPrice: { 
    fontSize: 16, 
    fontWeight: 'bold', 
    color: '#1f2937' 
  },
  changeContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginTop: 2 
  },
  changeText: { 
    fontSize: 14, 
    marginLeft: 4 
  },
});
