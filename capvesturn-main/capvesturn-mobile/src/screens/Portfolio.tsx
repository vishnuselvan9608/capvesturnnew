import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function Portfolio() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Portfolio Screen</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
  },
  text: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
});