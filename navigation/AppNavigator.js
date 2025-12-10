// src/navigation/AppNavigator.js
import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text, View, ActivityIndicator } from 'react-native';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../config/firebase';
import { COLORS } from '../constants/colors';

// Screens
import LoginScreen from '../screens/LoginScreen';
import HomeScreen from '../screens/HomeScreen';
import CycleScreen from '../screens/CycleScreen';
import SymptomsScreen from '../screens/SymptomsScreen';
import ImageScannerScreen from '../screens/ImageScannerScreen';
import PredictionScreen from '../screens/PredictionScreen';
import ProfileScreen from '../screens/ProfileScreen';
import FAQBotScreen from '../screens/FAQBotScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const TabIcon = ({ icon, focused, label }) => (
  <View style={{ alignItems: 'center', justifyContent: 'center', flex: 1 }}>
    <Text style={{ fontSize: 20, marginBottom: 4 }}>{icon}</Text>
    <Text
      style={{
        fontSize: 10,
        color: focused ? COLORS.primary : COLORS.textSecondary,
        fontWeight: focused ? '600' : '400',
      }}>
      {label}
    </Text>
  </View>
);

// ✅ Bottom Tabs
function BottomTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: COLORS.cardBackground,
          borderTopWidth: 1,
          borderTopColor: COLORS.border,
          height: 70,
          paddingBottom: 10,
          paddingTop: 10,
        },
        tabBarShowLabel: false,
      }}>
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon icon="🏠" focused={focused} label="Home" />
          ),
        }}
      />
      <Tab.Screen
        name="Cycle"
        component={CycleScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon icon="📅" focused={focused} label="Cycle" />
          ),
        }}
      />
      <Tab.Screen
        name="Symptoms"
        component={SymptomsScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon icon="📊" focused={focused} label="Symptoms" />
          ),
        }}
      />
      <Tab.Screen
        name="Scanner"
        component={ImageScannerScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon icon="🔬" focused={focused} label="AI Scan" />
          ),
        }}
      />
      <Tab.Screen
        name="Prediction"
        component={PredictionScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon icon="🔮" focused={focused} label="Predict" />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon icon="👤" focused={focused} label="Profile" />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

// ✅ Stack Navigation
export default function AppNavigator() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  if (loading) {
    return (
      <View style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: COLORS.background,
      }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={{ marginTop: 10, color: COLORS.textSecondary }}>Loading...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <>
            <Stack.Screen name="MainTabs" component={BottomTabs} />
            <Stack.Screen name="Prediction" component={PredictionScreen} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen name="Symptoms" component={SymptomsScreen} />
            <Stack.Screen name="Cycle" component={CycleScreen} />
            <Stack.Screen name="FAQBotScreen" component={FAQBotScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}