/**
 * OSHAR MAARIF - App Context
 * Global state management for user settings and bankroll
 */

import React, { createContext, useContext, useReducer, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@oshar_maarif_state';

const initialState = {
  userId: 'demo-user',
  userName: 'Demo User',
  subscription: 'free',      // 'free' | 'premium'
  riskProfile: 'moderate',   // 'conservative' | 'moderate' | 'aggressive'
  bankroll: 1000,
  initialBankroll: 1000,
  currency: 'EUR',
  stats: null,
  recentBets: [],
  isLoading: false,
  error: null,
};

const ACTION = {
  SET_USER: 'SET_USER',
  SET_BANKROLL: 'SET_BANKROLL',
  SET_RISK_PROFILE: 'SET_RISK_PROFILE',
  SET_SUBSCRIPTION: 'SET_SUBSCRIPTION',
  SET_STATS: 'SET_STATS',
  ADD_BET: 'ADD_BET',
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
};

function reducer(state, action) {
  switch (action.type) {
    case ACTION.SET_USER:
      return { ...state, ...action.payload };
    case ACTION.SET_BANKROLL:
      return { ...state, bankroll: action.payload };
    case ACTION.SET_RISK_PROFILE:
      return { ...state, riskProfile: action.payload };
    case ACTION.SET_SUBSCRIPTION:
      return { ...state, subscription: action.payload };
    case ACTION.SET_STATS:
      return { ...state, stats: action.payload };
    case ACTION.ADD_BET:
      return { ...state, recentBets: [action.payload, ...state.recentBets].slice(0, 50) };
    case ACTION.SET_LOADING:
      return { ...state, isLoading: action.payload };
    case ACTION.SET_ERROR:
      return { ...state, error: action.payload };
    default:
      return state;
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Persist state to AsyncStorage
  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({
      riskProfile: state.riskProfile,
      bankroll: state.bankroll,
      initialBankroll: state.initialBankroll,
      subscription: state.subscription,
      recentBets: state.recentBets,
    })).catch(console.warn);
  }, [state.riskProfile, state.bankroll, state.subscription, state.recentBets]);

  // Load persisted state on mount
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then(json => {
        if (json) {
          const saved = JSON.parse(json);
          dispatch({ type: ACTION.SET_USER, payload: saved });
        }
      })
      .catch(console.warn);
  }, []);

  const setRiskProfile = (profile) =>
    dispatch({ type: ACTION.SET_RISK_PROFILE, payload: profile });

  const setBankroll = (amount) =>
    dispatch({ type: ACTION.SET_BANKROLL, payload: amount });

  const addBet = (bet) =>
    dispatch({ type: ACTION.ADD_BET, payload: bet });

  const upgradeToPremiun = () =>
    dispatch({ type: ACTION.SET_SUBSCRIPTION, payload: 'premium' });

  const isPremium = state.subscription === 'premium';

  return (
    <AppContext.Provider value={{
      ...state,
      setRiskProfile,
      setBankroll,
      addBet,
      upgradeToPremiun,
      isPremium,
      dispatch,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export default AppContext;
