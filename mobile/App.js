/**
 * OSHAR MAARIF
 * AI-Powered Horse Racing Decision System
 * Focused on ZEturf Race Meetings
 *
 * ⚠️ LEGAL DISCLAIMER: This application provides probabilistic analysis
 * and does not guarantee winnings. Gambling involves risk. Play responsibly. 18+
 */

import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider } from './src/context/AppContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <StatusBar style="light" backgroundColor="#0A0E1A" />
        <AppNavigator />
      </AppProvider>
    </SafeAreaProvider>
  );
}
