import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { QueryClient, QueryClientProvider } from 'react-query';
import { StatusBar } from 'expo-status-bar';
import Icon from 'react-native-vector-icons/Feather';

import Markets from './src/screens/Markets';
import Portfolio from './src/screens/Portfolio';
import Wallet from './src/screens/Wallet';
import Profile from './src/screens/Profile';

const Tab = createBottomTabNavigator();
const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <NavigationContainer>
        <StatusBar style="auto" />
        <Tab.Navigator
          screenOptions={({ route }) => ({
            tabBarIcon: ({ focused, color, size }) => {
              let iconName;

              switch (route.name) {
                case 'Markets':
                  iconName = 'bar-chart-2';
                  break;
                case 'Portfolio':
                  iconName = 'pie-chart';
                  break;
                case 'Wallet':
                  iconName = 'wallet';
                  break;
                case 'Profile':
                  iconName = 'user';
                  break;
                default:
                  iconName = 'circle';
              }

              return <Icon name={iconName} size={size} color={color} />;
            },
            tabBarActiveTintColor: '#2563eb',
            tabBarInactiveTintColor: 'gray',
            headerStyle: {
              backgroundColor: '#ffffff',
            },
            headerTitleStyle: {
              fontWeight: 'bold',
              color: '#1f2937',
            },
          })}
        >
          <Tab.Screen name="Markets" component={Markets} />
          <Tab.Screen name="Portfolio" component={Portfolio} />
          <Tab.Screen name="Wallet" component={Wallet} />
          <Tab.Screen name="Profile" component={Profile} />
        </Tab.Navigator>
      </NavigationContainer>
    </QueryClientProvider>
  );
}