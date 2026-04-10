/**
 * OSHAR MAARIF - Screen 2: Race Analysis
 * Full AI analysis of a single race
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, StatusBar
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize, BorderRadius, Shadow, getDifficultyColor, getScoreColor } from '../theme/colors';
import HorseCard from '../components/HorseCard';
import ValueBadge from '../components/ValueBadge';
import { getRaceAnalysis } from '../services/api';
import { useApp } from '../context/AppContext';

function RaceInfoBar({ raceInfo }) {
  return (
    <View style={styles.infoBar}>
      {[
        { label: 'Distance', value: `${raceInfo.distance}m` },
        { label: 'Surface', value: raceInfo.surface },
        { label: 'Conditions', value: raceInfo.conditions },
        { label: 'Category', value: raceInfo.category },
      ].map(item => (
        <View key={item.label} style={styles.infoItem}>
          <Text style={styles.infoValue}>{item.value}</Text>
          <Text style={styles.infoLabel}>{item.label}</Text>
        </View>
      ))}
    </View>
  );
}

function ModelConfidenceBar({ confidence, fieldStrength }) {
  const color = confidence >= 75 ? Colors.value
    : confidence >= 55 ? Colors.gold
    : Colors.risk;

  return (
    <View style={styles.confidenceContainer}>
      <View style={styles.confidenceHeader}>
        <Text style={styles.confidenceTitle}>Model Confidence</Text>
        <Text style={[styles.confidenceValue, { color }]}>{confidence}%</Text>
      </View>
      <View style={styles.confidenceBarBg}>
        <View style={[styles.confidenceBarFill, { width: `${confidence}%`, backgroundColor: color }]} />
      </View>
      <Text style={styles.fieldStrength}>Field Strength: {fieldStrength}</Text>
    </View>
  );
}

function MonteCarloSection({ monteCarlo, isPremium }) {
  if (!isPremium) {
    return (
      <View style={styles.premiumSection}>
        <Ionicons name="lock-closed" size={24} color={Colors.gold} />
        <Text style={styles.premiumTitle}>Monte Carlo Simulation</Text>
        <Text style={styles.premiumDesc}>
          {monteCarlo?.simulationCount?.toLocaleString()} simulations run. Upgrade to view results.
        </Text>
        <TouchableOpacity style={styles.upgradeButton}>
          <Text style={styles.upgradeText}>Upgrade to Premium</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.mcContainer}>
      <Text style={styles.sectionTitle}>
        Monte Carlo · {monteCarlo?.simulationCount?.toLocaleString()} sims
      </Text>
      {monteCarlo?.topExactas?.slice(0, 3).map((exacta, i) => (
        <View key={i} style={styles.exactaRow}>
          <Text style={styles.exactaRank}>#{i + 1}</Text>
          <Text style={styles.exactaHorses}>
            {exacta.horse1} → {exacta.horse2}
          </Text>
          <View style={[styles.exactaProb, { backgroundColor: Colors.valueBg }]}>
            <Text style={[styles.exactaProbText, { color: Colors.value }]}>
              {exacta.probability}%
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const SORT_OPTIONS = ['Rank', 'Odds', 'Value'];

export default function RaceAnalysisScreen({ route, navigation }) {
  const { meetingId, raceId, raceName } = route.params;
  const { bankroll, riskProfile, isPremium } = useApp();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortBy, setSortBy] = useState('Rank');
  const [showValueOnly, setShowValueOnly] = useState(false);

  const loadAnalysis = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getRaceAnalysis(meetingId, raceId, { bankroll, riskProfile });
      if (response.success) {
        setData(response.data);
        setError(null);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [meetingId, raceId, bankroll, riskProfile]);

  useEffect(() => {
    loadAnalysis();
  }, []);

  const sortedHorses = () => {
    if (!data?.analysis?.horses) return [];
    let horses = [...data.analysis.horses];

    if (showValueOnly) {
      horses = horses.filter(h => h.valueBet?.tag === 'VALUE BET');
    }

    switch (sortBy) {
      case 'Odds':
        return horses.sort((a, b) => a.odds - b.odds);
      case 'Value':
        return horses.sort((a, b) => (b.valueBet?.expectedValue || 0) - (a.valueBet?.expectedValue || 0));
      default:
        return horses.sort((a, b) => a.rank - b.rank);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>AI analyzing race...</Text>
        <Text style={styles.loadingSubtext}>Running Monte Carlo simulation</Text>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.centered}>
        <Ionicons name="alert-circle" size={48} color={Colors.risk} />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadAnalysis}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const { raceInfo, analysis, monteCarlo } = data || {};
  const diffColor = getDifficultyColor(raceInfo?.difficulty);
  const horses = sortedHorses();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      {/* Navigation header */}
      <View style={styles.navHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.navTitle}>
          <Text style={styles.navTitleText} numberOfLines={1}>{raceName}</Text>
          <Text style={styles.navSubtitle}>{raceInfo?.time} · {raceInfo?.track?.name}</Text>
        </View>
        <TouchableOpacity
          style={styles.strategyButton}
          onPress={() => navigation.navigate('BettingStrategy', {
            meetingId, raceId, raceName,
            analysisData: data,
          })}
        >
          <Ionicons name="trending-up" size={20} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Race info */}
        <LinearGradient colors={['#1C2333', '#111827']} style={styles.raceHeader}>
          <View style={styles.raceHeaderTop}>
            <View>
              <Text style={styles.raceCategory}>{raceInfo?.category}</Text>
              <View style={styles.raceHeaderMeta}>
                <View style={[styles.diffBadge, { borderColor: diffColor, backgroundColor: diffColor + '20' }]}>
                  <Text style={[styles.diffText, { color: diffColor }]}>
                    {raceInfo?.difficulty}
                  </Text>
                </View>
                <Text style={styles.horsesCount}>{data?.monteCarlo?.results?.length} runners</Text>
              </View>
            </View>
            <View style={styles.prizePool}>
              <Text style={styles.prizeAmount}>
                €{raceInfo?.prizePool?.toLocaleString()}
              </Text>
              <Text style={styles.prizeLabel}>Prize Pool</Text>
            </View>
          </View>

          <RaceInfoBar raceInfo={raceInfo || {}} />
        </LinearGradient>

        {/* Model confidence */}
        {analysis && (
          <View style={styles.section}>
            <ModelConfidenceBar
              confidence={analysis.modelConfidence}
              fieldStrength={analysis.fieldStrength}
            />
          </View>
        )}

        {/* Top value bets highlight */}
        {analysis?.topValueBets?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Top Value Bets</Text>
            <View style={styles.valueBetsRow}>
              {analysis.topValueBets.map((horse, i) => (
                <View key={horse.id} style={styles.valueBetCard}>
                  <Text style={styles.valueBetHorse} numberOfLines={1}>{horse.name}</Text>
                  <Text style={styles.valueBetOdds}>@{horse.odds}</Text>
                  <ValueBadge tag={horse.valueBet?.tag} size="sm" />
                  <Text style={[styles.valueBetScore, { color: getScoreColor(horse.osharScore) }]}>
                    {horse.osharScore}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Sort & filter controls */}
        <View style={styles.controlsRow}>
          <View style={styles.sortTabs}>
            {SORT_OPTIONS.map(opt => (
              <TouchableOpacity
                key={opt}
                style={[styles.sortTab, sortBy === opt && styles.sortTabActive]}
                onPress={() => setSortBy(opt)}
              >
                <Text style={[styles.sortTabText, sortBy === opt && styles.sortTabTextActive]}>
                  {opt}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity
            style={[styles.valueFilter, showValueOnly && styles.valueFilterActive]}
            onPress={() => setShowValueOnly(!showValueOnly)}
          >
            <Ionicons
              name="filter"
              size={14}
              color={showValueOnly ? Colors.value : Colors.textMuted}
            />
            <Text style={[styles.valueFilterText, showValueOnly && { color: Colors.value }]}>
              Value Only
            </Text>
          </TouchableOpacity>
        </View>

        {/* Horses list */}
        <View style={styles.section}>
          {horses.map((horse) => (
            <HorseCard
              key={horse.id}
              horse={horse}
              rank={horse.rank}
              isPremium={isPremium}
            />
          ))}
          {horses.length === 0 && (
            <View style={styles.emptyHorses}>
              <Text style={styles.emptyText}>
                No horses match the current filter
              </Text>
            </View>
          )}
        </View>

        {/* Monte Carlo */}
        <View style={styles.section}>
          <MonteCarloSection monteCarlo={monteCarlo} isPremium={isPremium} />
        </View>

        {/* CTA to strategy */}
        <TouchableOpacity
          style={styles.strategyCTA}
          onPress={() => navigation.navigate('BettingStrategy', {
            meetingId, raceId, raceName,
            analysisData: data,
          })}
        >
          <LinearGradient
            colors={[Colors.primaryDark, Colors.primary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.strategyCTAGradient}
          >
            <Ionicons name="trending-up" size={20} color={Colors.textPrimary} />
            <Text style={styles.strategyCTAText}>View Betting Strategy</Text>
            <Ionicons name="arrow-forward" size={20} color={Colors.textPrimary} />
          </LinearGradient>
        </TouchableOpacity>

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
  centered: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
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
  strategyButton: {
    padding: Spacing.xs,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.md,
  },
  raceHeader: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    ...Shadow.md,
  },
  raceHeaderTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  raceCategory: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  raceHeaderMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: 4,
  },
  diffBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
  diffText: {
    fontSize: FontSize.xs,
    fontWeight: '700',
  },
  horsesCount: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  prizePool: {
    alignItems: 'flex-end',
  },
  prizeAmount: {
    fontSize: FontSize.xl,
    fontWeight: '800',
    color: Colors.gold,
  },
  prizeLabel: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  infoBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.surfaceBorder,
  },
  infoItem: {
    alignItems: 'center',
  },
  infoValue: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  infoLabel: {
    fontSize: 10,
    color: Colors.textMuted,
    marginTop: 2,
  },
  section: {
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: Colors.textSecondary,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: Spacing.sm,
  },
  confidenceContainer: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  confidenceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  confidenceTitle: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  confidenceValue: {
    fontSize: FontSize.sm,
    fontWeight: '800',
  },
  confidenceBarBg: {
    height: 8,
    backgroundColor: Colors.surfaceBorder,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
    marginBottom: 4,
  },
  confidenceBarFill: {
    height: '100%',
    borderRadius: BorderRadius.full,
  },
  fieldStrength: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  valueBetsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  valueBetCard: {
    flex: 1,
    backgroundColor: Colors.valueBg,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.value,
    gap: 4,
  },
  valueBetHorse: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  valueBetOdds: {
    fontSize: FontSize.sm,
    fontWeight: '800',
    color: Colors.gold,
  },
  valueBetScore: {
    fontSize: FontSize.xl,
    fontWeight: '900',
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  sortTabs: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.md,
    padding: 2,
    gap: 2,
  },
  sortTab: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: BorderRadius.sm,
  },
  sortTabActive: {
    backgroundColor: Colors.primary,
  },
  sortTabText: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  sortTabTextActive: {
    color: Colors.textPrimary,
  },
  valueFilter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  valueFilterActive: {
    borderColor: Colors.value,
    backgroundColor: Colors.valueBg,
  },
  valueFilterText: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    color: Colors.textMuted,
  },
  mcContainer: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  exactaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surfaceBorder,
    gap: Spacing.sm,
  },
  exactaRank: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: Colors.textMuted,
    width: 24,
  },
  exactaHorses: {
    flex: 1,
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  exactaProb: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
  },
  exactaProbText: {
    fontSize: FontSize.xs,
    fontWeight: '700',
  },
  premiumSection: {
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.gold,
    gap: Spacing.sm,
  },
  premiumTitle: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  premiumDesc: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  upgradeButton: {
    backgroundColor: Colors.gold,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.xs,
  },
  upgradeText: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: Colors.textInverse,
  },
  strategyCTA: {
    marginTop: Spacing.md,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    ...Shadow.md,
  },
  strategyCTAGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  strategyCTAText: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.textPrimary,
    flex: 1,
    textAlign: 'center',
  },
  emptyHorses: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
  },
  loadingText: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  loadingSubtext: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  errorText: {
    fontSize: FontSize.sm,
    color: Colors.risk,
    textAlign: 'center',
    paddingHorizontal: Spacing.xl,
  },
  retryButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  retryText: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
});
