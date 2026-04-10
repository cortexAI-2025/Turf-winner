/**
 * OSHAR MAARIF - Screen 3: Betting Strategy
 * AI-generated betting plan with stake distribution
 */

import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Modal, TextInput, Alert, StatusBar
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize, BorderRadius, Shadow } from '../theme/colors';
import BettingPlan from '../components/BettingPlan';
import { useApp } from '../context/AppContext';
import { placeBet } from '../services/api';

const RISK_PROFILE_CONFIG = {
  conservative: {
    label: 'Conservative',
    icon: '🛡️',
    color: Colors.value,
    desc: 'Low risk, focus on value bets and place bets',
  },
  moderate: {
    label: 'Moderate',
    icon: '⚖️',
    color: Colors.primary,
    desc: 'Balanced approach, mix of Win and Exacta',
  },
  aggressive: {
    label: 'Aggressive',
    icon: '🔥',
    color: Colors.risk,
    desc: 'High stakes, full bet types including Trio/Quinté',
  },
};

function RiskProfileSelector({ current, onChange }) {
  return (
    <View style={styles.profileSelector}>
      <Text style={styles.profileSelectorTitle}>Risk Profile</Text>
      <View style={styles.profileOptions}>
        {Object.entries(RISK_PROFILE_CONFIG).map(([key, config]) => (
          <TouchableOpacity
            key={key}
            style={[
              styles.profileOption,
              current === key && { borderColor: config.color, backgroundColor: config.color + '15' },
            ]}
            onPress={() => onChange(key)}
          >
            <Text style={styles.profileIcon}>{config.icon}</Text>
            <Text style={[styles.profileLabel, current === key && { color: config.color }]}>
              {config.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

function BankrollEditor({ bankroll, onSave }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(bankroll.toString());

  const handleSave = () => {
    const num = parseFloat(value);
    if (!isNaN(num) && num >= 10) {
      onSave(num);
      setEditing(false);
    } else {
      Alert.alert('Invalid amount', 'Minimum bankroll is €10');
    }
  };

  return (
    <View style={styles.bankrollEditor}>
      <View style={styles.bankrollRow}>
        <View>
          <Text style={styles.bankrollLabel}>Your Bankroll</Text>
          <Text style={styles.bankrollValue}>€{bankroll.toFixed(2)}</Text>
        </View>
        <TouchableOpacity
          style={styles.editBankrollBtn}
          onPress={() => setEditing(true)}
        >
          <Ionicons name="pencil" size={14} color={Colors.primary} />
          <Text style={styles.editBankrollText}>Edit</Text>
        </TouchableOpacity>
      </View>

      <Modal visible={editing} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Set Bankroll</Text>
            <TextInput
              style={styles.bankrollInput}
              value={value}
              onChangeText={setValue}
              keyboardType="decimal-pad"
              placeholder="Enter amount (€)"
              placeholderTextColor={Colors.textMuted}
              autoFocus
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancel}
                onPress={() => setEditing(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSave} onPress={handleSave}>
                <Text style={styles.modalSaveText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

export default function BettingStrategyScreen({ route, navigation }) {
  const { raceName, analysisData } = route.params || {};
  const { bankroll, setBankroll, riskProfile, setRiskProfile, isPremium, userId, addBet } = useApp();

  const [currentStrategy, setCurrentStrategy] = useState(null);
  const [placingBet, setPlacingBet] = useState(false);

  // Extract strategy from pre-loaded analysis or use current profile's strategy
  useEffect(() => {
    if (analysisData?.strategy) {
      setCurrentStrategy(analysisData.strategy);
    }
  }, [analysisData, riskProfile, bankroll]);

  // Regenerate strategy when profile or bankroll changes
  const handleProfileChange = (profile) => {
    setRiskProfile(profile);
    // In a real app, we'd re-fetch the strategy from API
    // For now, show the existing one with new profile label
    if (analysisData?.strategy) {
      setCurrentStrategy({
        ...analysisData.strategy,
        profileUsed: RISK_PROFILE_CONFIG[profile]?.label || profile,
      });
    }
  };

  const handlePlaceBet = async (bet) => {
    if (!isPremium) {
      Alert.alert(
        'Premium Feature',
        'Upgrade to Premium to place bets and track your performance.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Upgrade', onPress: () => navigation.navigate('Dashboard') },
        ]
      );
      return;
    }

    Alert.alert(
      'Confirm Bet',
      `Place ${bet.type} bet on ${Array.isArray(bet.horses) ? bet.horses.join(', ') : bet.horse}\nStake: €${bet.stake?.toFixed(2)}\nOdds: @${bet.odds || 'various'}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            setPlacingBet(true);
            try {
              const response = await placeBet('demo-user', {
                raceId: route.params?.raceId,
                raceName,
                betType: bet.type,
                horses: Array.isArray(bet.horses) ? bet.horses : [bet.horse],
                odds: bet.odds,
                stake: bet.stake,
              });
              if (response.success) {
                addBet(response.data);
                Alert.alert('Bet Placed!', `€${bet.stake?.toFixed(2)} on ${bet.type}`);
              }
            } catch (err) {
              Alert.alert('Error', err.message);
            } finally {
              setPlacingBet(false);
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      {/* Header */}
      <View style={styles.navHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.navTitle}>
          <Text style={styles.navTitleText}>Betting Strategy</Text>
          {raceName && (
            <Text style={styles.navSubtitle} numberOfLines={1}>{raceName}</Text>
          )}
        </View>
        {!isPremium && (
          <TouchableOpacity style={styles.premiumTag} onPress={() => navigation.navigate('Dashboard')}>
            <Ionicons name="star" size={14} color={Colors.gold} />
            <Text style={styles.premiumTagText}>Premium</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Bankroll editor */}
        <BankrollEditor bankroll={bankroll} onSave={setBankroll} />

        {/* Risk profile selector */}
        <RiskProfileSelector current={riskProfile} onChange={handleProfileChange} />

        {/* Profile description */}
        <View style={styles.profileDesc}>
          <Text style={[styles.profileDescText, {
            color: RISK_PROFILE_CONFIG[riskProfile]?.color || Colors.textSecondary,
          }]}>
            {RISK_PROFILE_CONFIG[riskProfile]?.icon}  {RISK_PROFILE_CONFIG[riskProfile]?.desc}
          </Text>
        </View>

        {/* Strategy plan */}
        {currentStrategy ? (
          <BettingPlan
            strategy={currentStrategy}
            isPremium={isPremium}
            onPlaceBet={handlePlaceBet}
          />
        ) : (
          <View style={styles.noStrategy}>
            <LinearGradient
              colors={['#1C2333', '#111827']}
              style={styles.noStrategyGradient}
            >
              <Ionicons name="analytics" size={48} color={Colors.textMuted} />
              <Text style={styles.noStrategyText}>
                Open a race from the Meetings tab to generate a betting strategy.
              </Text>
              <TouchableOpacity
                style={styles.goToMeetingsBtn}
                onPress={() => navigation.navigate('Meetings')}
              >
                <Text style={styles.goToMeetingsText}>View Race Meetings</Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>
        )}

        {/* Premium upsell */}
        {!isPremium && (
          <View style={styles.premiumUpsell}>
            <LinearGradient
              colors={['#78350F', '#92400E']}
              style={styles.upsellGradient}
            >
              <View style={styles.upsellHeader}>
                <Ionicons name="star" size={24} color={Colors.gold} />
                <Text style={styles.upsellTitle}>Unlock Premium</Text>
              </View>
              <View style={styles.upsellFeatures}>
                {[
                  'Full AI predictions & OSHAR breakdown',
                  'Monte Carlo simulation results',
                  'One-tap bet placement',
                  'Advanced bankroll tracking',
                  'Automated bet history',
                ].map((f, i) => (
                  <View key={i} style={styles.upsellFeature}>
                    <Ionicons name="checkmark-circle" size={14} color={Colors.gold} />
                    <Text style={styles.upsellFeatureText}>{f}</Text>
                  </View>
                ))}
              </View>
              <TouchableOpacity style={styles.upsellButton}>
                <Text style={styles.upsellButtonText}>Upgrade to Premium · €9.99/mo</Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>
        )}

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  navHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surfaceBorder,
  },
  backBtn: {
    padding: Spacing.xs,
    marginRight: Spacing.xs,
  },
  navTitle: {
    flex: 1,
  },
  navTitleText: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  navSubtitle: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  premiumTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.gold + '20',
    borderWidth: 1,
    borderColor: Colors.gold,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
  },
  premiumTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.gold,
  },
  scroll: {
    padding: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  bankrollEditor: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    ...Shadow.sm,
  },
  bankrollRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bankrollLabel: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  bankrollValue: {
    fontSize: FontSize.xxl,
    fontWeight: '900',
    color: Colors.textPrimary,
    marginTop: 2,
  },
  editBankrollBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
  },
  editBankrollText: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    color: Colors.primary,
  },
  profileSelector: {
    marginBottom: Spacing.sm,
  },
  profileSelectorTitle: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    color: Colors.textSecondary,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: Spacing.sm,
  },
  profileOptions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  profileOption: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    gap: 4,
  },
  profileIcon: {
    fontSize: FontSize.xl,
  },
  profileLabel: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  profileDesc: {
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    marginBottom: Spacing.md,
  },
  profileDescText: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    textAlign: 'center',
  },
  noStrategy: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    marginBottom: Spacing.md,
    ...Shadow.sm,
  },
  noStrategyGradient: {
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.md,
  },
  noStrategyText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  goToMeetingsBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  goToMeetingsText: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  premiumUpsell: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    marginTop: Spacing.md,
    ...Shadow.md,
  },
  upsellGradient: {
    padding: Spacing.md,
  },
  upsellHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  upsellTitle: {
    fontSize: FontSize.xl,
    fontWeight: '800',
    color: Colors.gold,
  },
  upsellFeatures: {
    gap: Spacing.xs,
    marginBottom: Spacing.md,
  },
  upsellFeature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  upsellFeatureText: {
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
  },
  upsellButton: {
    backgroundColor: Colors.gold,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
  },
  upsellButtonText: {
    fontSize: FontSize.md,
    fontWeight: '800',
    color: Colors.textInverse,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  modalTitle: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  bankrollInput: {
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'center',
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  modalCancel: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  modalCancelText: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  modalSave: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    backgroundColor: Colors.primary,
  },
  modalSaveText: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
});
