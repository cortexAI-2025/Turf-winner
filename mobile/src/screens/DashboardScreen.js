/**
 * OSHAR MAARIF - Screen 4: User Performance Dashboard
 * Bankroll, ROI, win rate, bet history
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  FlatList, RefreshControl, StatusBar
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize, BorderRadius, Shadow } from '../theme/colors';
import { getUserProfile, getUserBets } from '../services/api';
import { useApp } from '../context/AppContext';

function StatCard({ label, value, subValue, color, icon }) {
  return (
    <View style={[styles.statCard, { borderTopColor: color }]}>
      <View style={styles.statCardHeader}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      {subValue && <Text style={styles.statSubValue}>{subValue}</Text>}
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function BankrollChart({ history }) {
  if (!history || history.length < 2) {
    return (
      <View style={styles.chartEmpty}>
        <Text style={styles.chartEmptyText}>Place bets to see bankroll history</Text>
      </View>
    );
  }

  const max = Math.max(...history.map(h => h.value));
  const min = Math.min(...history.map(h => h.value));
  const range = max - min || 1;
  const chartHeight = 100;

  return (
    <View style={styles.chartContainer}>
      <View style={styles.chart}>
        {history.map((point, i) => {
          const barH = ((point.value - min) / range) * (chartHeight - 20) + 10;
          const color = point.value >= (history[0]?.value || 0) ? Colors.value : Colors.risk;
          return (
            <View key={i} style={styles.chartBar}>
              <View style={[styles.bar, { height: barH, backgroundColor: color }]} />
            </View>
          );
        })}
      </View>
      <View style={styles.chartLabels}>
        <Text style={styles.chartLabel}>€{min.toFixed(0)}</Text>
        <Text style={styles.chartLabel}>€{max.toFixed(0)}</Text>
      </View>
    </View>
  );
}

function BetHistoryItem({ bet }) {
  const statusColor = bet.status === 'won' ? Colors.value
    : bet.status === 'lost' ? Colors.risk
    : Colors.gold;

  const profit = bet.status === 'won' ? bet.returns - bet.stake
    : bet.status === 'lost' ? -bet.stake
    : 0;

  return (
    <View style={styles.betHistoryItem}>
      <View style={[styles.betStatusDot, { backgroundColor: statusColor }]} />
      <View style={styles.betHistoryInfo}>
        <Text style={styles.betHistoryType}>{bet.betType}</Text>
        <Text style={styles.betHistoryRace} numberOfLines={1}>{bet.raceName}</Text>
        <Text style={styles.betHistoryHorses} numberOfLines={1}>
          {Array.isArray(bet.horses) ? bet.horses.join(', ') : bet.horses}
        </Text>
      </View>
      <View style={styles.betHistoryRight}>
        <Text style={styles.betHistoryStake}>€{bet.stake?.toFixed(2)}</Text>
        {bet.status !== 'pending' && (
          <Text style={[styles.betHistoryProfit, { color: profit >= 0 ? Colors.value : Colors.risk }]}>
            {profit >= 0 ? '+' : ''}€{profit.toFixed(2)}
          </Text>
        )}
        <View style={[styles.betStatusBadge, { backgroundColor: statusColor + '20', borderColor: statusColor }]}>
          <Text style={[styles.betStatusText, { color: statusColor }]}>
            {bet.status?.toUpperCase()}
          </Text>
        </View>
      </View>
    </View>
  );
}

export default function DashboardScreen({ navigation }) {
  const { bankroll, isPremium, upgradeToPremiun, setRiskProfile, riskProfile } = useApp();

  const [profile, setProfile] = useState(null);
  const [bets, setBets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [betFilter, setBetFilter] = useState('all');

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const [profileRes, betsRes] = await Promise.all([
        getUserProfile('demo-user'),
        getUserBets('demo-user'),
      ]);

      if (profileRes.success) setProfile(profileRes.data);
      if (betsRes.success) setBets(betsRes.data);
    } catch (err) {
      console.warn('Dashboard load error:', err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, []);

  const stats = profile?.stats || {};
  const filteredBets = betFilter === 'all'
    ? bets
    : bets.filter(b => b.status === betFilter);

  // Mock bankroll history for chart
  const bankrollHistory = [
    { value: stats.initialBankroll || 1000 },
    { value: (stats.initialBankroll || 1000) * 0.95 },
    { value: (stats.initialBankroll || 1000) * 1.08 },
    { value: (stats.initialBankroll || 1000) * 1.03 },
    { value: stats.bankroll || 1000 },
  ].filter(h => h.value > 0);

  const roiColor = stats.roi >= 0 ? Colors.value : Colors.risk;
  const bankrollChangeColor = stats.bankrollChange >= 0 ? Colors.value : Colors.risk;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      {/* Header */}
      <LinearGradient colors={['#111827', '#0A0E1A']} style={styles.header}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerGreeting}>Dashboard</Text>
            <Text style={styles.headerUsername}>{profile?.name || 'Demo User'}</Text>
          </View>
          <View style={styles.headerBadges}>
            {isPremium ? (
              <View style={styles.premiumBadge}>
                <Ionicons name="star" size={12} color={Colors.gold} />
                <Text style={styles.premiumBadgeText}>PREMIUM</Text>
              </View>
            ) : (
              <TouchableOpacity style={styles.upgradeBadge} onPress={upgradeToPremiun}>
                <Text style={styles.upgradeBadgeText}>FREE · Upgrade</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadData(true)}
            tintColor={Colors.primary}
          />
        }
      >
        {/* Bankroll hero */}
        <LinearGradient
          colors={['#1C2333', '#111827']}
          style={styles.bankrollHero}
        >
          <Text style={styles.bankrollHeroLabel}>Total Bankroll</Text>
          <Text style={styles.bankrollHeroValue}>€{(stats.bankroll || bankroll).toFixed(2)}</Text>
          {stats.bankrollChange !== undefined && (
            <View style={styles.bankrollChangeRow}>
              <Ionicons
                name={stats.bankrollChange >= 0 ? 'trending-up' : 'trending-down'}
                size={16}
                color={bankrollChangeColor}
              />
              <Text style={[styles.bankrollChange, { color: bankrollChangeColor }]}>
                {stats.bankrollChange >= 0 ? '+' : ''}€{stats.bankrollChange?.toFixed(2)}
                {'  '}({stats.bankrollChangePct?.toFixed(1)}%)
              </Text>
            </View>
          )}

          {/* Bankroll chart */}
          <BankrollChart history={bankrollHistory} />
        </LinearGradient>

        {/* Stats grid */}
        <View style={styles.statsGrid}>
          <StatCard
            label="Win Rate"
            value={`${stats.winRate || 0}%`}
            subValue={`${stats.wins || 0}/${stats.settledBets || 0} bets`}
            color={Colors.value}
            icon="trophy"
          />
          <StatCard
            label="ROI"
            value={`${stats.roi >= 0 ? '+' : ''}${stats.roi || 0}%`}
            subValue={`€${stats.profit?.toFixed(2) || '0.00'} profit`}
            color={roiColor}
            icon="trending-up"
          />
          <StatCard
            label="Total Staked"
            value={`€${stats.totalStaked?.toFixed(0) || 0}`}
            subValue={`${stats.totalBets || 0} bets placed`}
            color={Colors.primary}
            icon="cash"
          />
          <StatCard
            label="Total Returns"
            value={`€${stats.totalReturns?.toFixed(0) || 0}`}
            subValue={`${stats.settledBets || 0} settled`}
            color={Colors.gold}
            icon="wallet"
          />
        </View>

        {/* Risk profile */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Risk Profile</Text>
          <View style={styles.riskOptions}>
            {[
              { key: 'conservative', icon: '🛡️', label: 'Conservative' },
              { key: 'moderate', icon: '⚖️', label: 'Moderate' },
              { key: 'aggressive', icon: '🔥', label: 'Aggressive' },
            ].map(option => (
              <TouchableOpacity
                key={option.key}
                style={[
                  styles.riskOption,
                  riskProfile === option.key && styles.riskOptionActive,
                ]}
                onPress={() => setRiskProfile(option.key)}
              >
                <Text style={styles.riskOptionIcon}>{option.icon}</Text>
                <Text style={[
                  styles.riskOptionLabel,
                  riskProfile === option.key && styles.riskOptionLabelActive,
                ]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Bet history */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Bet History</Text>

          {/* Filter tabs */}
          <View style={styles.betFilterTabs}>
            {['all', 'pending', 'won', 'lost'].map(f => (
              <TouchableOpacity
                key={f}
                style={[styles.betFilterTab, betFilter === f && styles.betFilterTabActive]}
                onPress={() => setBetFilter(f)}
              >
                <Text style={[styles.betFilterTabText, betFilter === f && styles.betFilterTabTextActive]}>
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {filteredBets.length > 0 ? (
            filteredBets.map(bet => (
              <BetHistoryItem key={bet.id} bet={bet} />
            ))
          ) : (
            <View style={styles.emptyBets}>
              <Ionicons name="receipt-outline" size={36} color={Colors.textMuted} />
              <Text style={styles.emptyBetsText}>
                {betFilter === 'all'
                  ? 'No bets placed yet.\nOpen a race to get started!'
                  : `No ${betFilter} bets`}
              </Text>
              {betFilter === 'all' && (
                <TouchableOpacity
                  style={styles.goToRacesBtn}
                  onPress={() => navigation.navigate('Meetings')}
                >
                  <Text style={styles.goToRacesBtnText}>View Races</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

        {/* Legal disclaimer */}
        <View style={styles.legalSection}>
          <Ionicons name="information-circle" size={16} color={Colors.textMuted} />
          <Text style={styles.legalText}>
            This application provides probabilistic analysis and does not guarantee winnings.
            Gambling involves risk. Play responsibly. 18+ only.
          </Text>
        </View>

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
  header: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surfaceBorder,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerGreeting: {
    fontSize: FontSize.xxl,
    fontWeight: '900',
    color: Colors.textPrimary,
    letterSpacing: 0.5,
  },
  headerUsername: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  headerBadges: {
    alignItems: 'flex-end',
  },
  premiumBadge: {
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
  premiumBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.gold,
    letterSpacing: 1,
  },
  upgradeBadge: {
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
  },
  upgradeBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  scroll: {
    padding: Spacing.md,
  },
  bankrollHero: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    ...Shadow.lg,
  },
  bankrollHeroLabel: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    color: Colors.textSecondary,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  bankrollHeroValue: {
    fontSize: FontSize.display,
    fontWeight: '900',
    color: Colors.textPrimary,
    letterSpacing: -1,
  },
  bankrollChangeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: Spacing.md,
  },
  bankrollChange: {
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
  chartContainer: {
    marginTop: Spacing.sm,
  },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 100,
    gap: 4,
  },
  chartBar: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  bar: {
    borderRadius: 2,
    minHeight: 4,
  },
  chartLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  chartLabel: {
    fontSize: 10,
    color: Colors.textMuted,
  },
  chartEmpty: {
    padding: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  chartEmptyText: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    fontStyle: 'italic',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  statCard: {
    width: '47.5%',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderTopWidth: 3,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    ...Shadow.sm,
  },
  statCardHeader: {
    marginBottom: Spacing.xs,
  },
  statValue: {
    fontSize: FontSize.xxl,
    fontWeight: '900',
  },
  statSubValue: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  statLabel: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    marginTop: 4,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  section: {
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    color: Colors.textSecondary,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: Spacing.sm,
  },
  riskOptions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  riskOption: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    gap: 4,
  },
  riskOptionActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '15',
  },
  riskOptionIcon: {
    fontSize: FontSize.lg,
  },
  riskOptionLabel: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  riskOptionLabelActive: {
    color: Colors.primary,
  },
  betFilterTabs: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.md,
    padding: 3,
    marginBottom: Spacing.sm,
    gap: 2,
  },
  betFilterTab: {
    flex: 1,
    paddingVertical: 6,
    alignItems: 'center',
    borderRadius: BorderRadius.sm,
  },
  betFilterTabActive: {
    backgroundColor: Colors.primary,
  },
  betFilterTabText: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  betFilterTabTextActive: {
    color: Colors.textPrimary,
  },
  betHistoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    gap: Spacing.sm,
  },
  betStatusDot: {
    width: 10,
    height: 10,
    borderRadius: BorderRadius.full,
    flexShrink: 0,
  },
  betHistoryInfo: {
    flex: 1,
  },
  betHistoryType: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  betHistoryRace: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  betHistoryHorses: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    marginTop: 1,
  },
  betHistoryRight: {
    alignItems: 'flex-end',
    gap: 3,
  },
  betHistoryStake: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  betHistoryProfit: {
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
  betStatusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
  betStatusText: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  emptyBets: {
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  emptyBetsText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  goToRacesBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.xs,
  },
  goToRacesBtnText: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  legalSection: {
    flexDirection: 'row',
    gap: Spacing.xs,
    padding: Spacing.md,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    marginTop: Spacing.sm,
  },
  legalText: {
    flex: 1,
    fontSize: 10,
    color: Colors.textMuted,
    lineHeight: 15,
    fontStyle: 'italic',
  },
});
