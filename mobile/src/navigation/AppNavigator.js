/**
 * OSHAR MAARIF - Navigation Configuration
 */

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';

import RaceMeetingsScreen from '../screens/RaceMeetingsScreen';
import RaceAnalysisScreen from '../screens/RaceAnalysisScreen';
import BettingStrategyScreen from '../screens/BettingStrategyScreen';
import DashboardScreen from '../screens/DashboardScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// Stack navigator for Meetings → Analysis → Strategy flow
function MeetingsStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.background },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="MeetingsList" component={RaceMeetingsScreen} />
      <Stack.Screen name="RaceAnalysis" component={RaceAnalysisScreen} />
      <Stack.Screen name="BettingStrategy" component={BettingStrategyScreen} />
    </Stack.Navigator>
  );
}

const TAB_ICONS = {
  Meetings: { active: 'flag', inactive: 'flag-outline' },
  Strategy: { active: 'trending-up', inactive: 'trending-up-outline' },
  Dashboard: { active: 'bar-chart', inactive: 'bar-chart-outline' },
};

export default function AppNavigator() {
  return (
    <NavigationContainer
      theme={{
        dark: true,
        colors: {
          primary: Colors.primary,
          background: Colors.background,
          card: Colors.surface,
          text: Colors.textPrimary,
          border: Colors.surfaceBorder,
          notification: Colors.risk,
        },
      }}
    >
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarStyle: {
            backgroundColor: Colors.surface,
            borderTopColor: Colors.surfaceBorder,
            borderTopWidth: 1,
            height: 60,
            paddingBottom: 8,
            paddingTop: 4,
          },
          tabBarActiveTintColor: Colors.primary,
          tabBarInactiveTintColor: Colors.textMuted,
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '600',
          },
          tabBarIcon: ({ focused, color, size }) => {
            const icons = TAB_ICONS[route.name];
            const iconName = focused ? icons?.active : icons?.inactive;
            return <Ionicons name={iconName || 'help-outline'} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen
          name="Meetings"
          component={MeetingsStack}
          options={{ title: 'Races' }}
        />
        <Tab.Screen
          name="Strategy"
          component={BettingStrategyScreen}
          options={{ title: 'Strategy' }}
        />
        <Tab.Screen
          name="Dashboard"
          component={DashboardScreen}
          options={{ title: 'Dashboard' }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
