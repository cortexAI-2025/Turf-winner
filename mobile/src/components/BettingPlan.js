/**
 * OSHAR MAARIF - Betting Plan Component
 * Displays AI-generated betting strategy
 */

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Spacing, FontSize, BorderRadius, Shadow } from '../theme/colors';

const BET_TYPE_COLORS = {
  Win: Colors.value,
  Place: Colors.primary,
  Exacta: Colors.gold,
  Trio: '#A78BFA',
  'Quinté+': '#EC4899',
};

const RISK_ICONS = {
  Low: '🟢',
  Medium: '🟡',
  High: '🔴',
};

function BetItem({ bet, onPlace, isPremium }) {
  const color = BET_TYPE_COLORS[bet.type] || Colors.primary;

  return (
    <View style={[styles.betItem, { borderLeftColor: color }]}>
      <View style={styles.betHeader}>
        <View style={[styles.betTypeBadge, { backgroundColor: color + '25', borderColor: color }]}>
          <Text style={[styles.betTypeText, { color }]}>{bet.type}</Text>
        </View>
        <View style={styles.betStakeRow}>
          <Text style={styles.betStakeLabel}>STAKE</Text>
          <Text style={styles.betStake}>€{bet.stake?.toFixed(2)}</Text>
        </View>
        <View style={styles.betReturnRow}>
          <Text style={styles.betReturnLabel}>MAX RETURN</Text>
          <Text style={[styles.betReturn, { color: Colors.value }]}>
            €{bet.potentialReturn?.toFixed(2)}
          </Text>
        </View>
      </View>

      <Text style={styles.betHorses}>
        {Array.isArray(bet.horses)
          ? bet.horses.join(' → ')
          : bet.horse}
      </Text>

      {bet.odds && (
        <Text style={styles.betOdds}>Odds: @{bet.odds}</Text>
      )}

      <Text style={styles.betRationale}>{bet.rationale}</Text>

      <View style={styles.betFooter}>
        <View style={[
          styles.confidenceBadge,
          {
            backgroundColor: bet.confidence === 'High' ? Colors.valueBg
              : bet.confidence === 'Medium' ? Colors.fairBg
              : Colors.surfaceElevated,
          },
        ]}>
          <Text style={[
            styles.confidenceText,
            {
              color: bet.confidence === 'High' ? Colors.value
                : bet.confidence === 'Medium' ? Colors.primary
                : Colors.textMuted,
            },
          ]}>
            {bet.confidence} Confidence
          </Text>
        </View>

        {isPremium && onPlace && (
          <TouchableOpacity
            style={styles.placeButton}
            onPress={() => onPlace(bet)}
          >
            <Text style={styles.placeButtonText}>Place Bet</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

export default function BettingPlan({ strategy, isPremium = false, onPlaceBet }) {
  const [activeTab, setActiveTab] = useState('bets');

  if (!strategy) {
    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyText}>No strategy generated</Text>
      </View>
    );
  }

  const riskColor = strategy.riskLevel === 'Low' ? Colors.value
    : strategy.riskLevel === 'Medium' ? Colors.gold
    : Colors.risk;

  return (
    <View style={styles.container}>
      {/* Strategy header */}
      <LinearGradient
        colors={['#1C2333', '#0A0E1A']}
        style={styles.strategyHeader}
      >
        <View style={styles.strategyMeta}>
          <View>
            <Text style={styles.profileLabel}>{strategy.profileUsed} Strategy</Text>
            <View style={styles.riskRow}>
              <Text style={styles.riskIcon}>{RISK_ICONS[strategy.riskLevel] || '⚪'}</Text>
              <Text style={[styles.riskLevel, { color: riskColor }]}>
                {strategy.riskLevel} Risk
              </Text>
            </View>
          </View>

          <View style={styles.stakesSummary}>
            <View style={styles.stakeItem}>
              <Text style={styles.stakeValue}>€{strategy.totalStake?.toFixed(2)}</Text>
              <Text style={styles.stakeItemLabel}>Total Stake</Text>
            </View>
            <View style={styles.stakeDivider} />
            <View style={styles.stakeItem}>
              <Text style={[styles.stakeValue, { color: Colors.value }]}>
                €{strategy.maxPotentialReturn?.toFixed(2)}
              </Text>
              <Text style={styles.stakeItemLabel}>Max Return</Text>
            </View>
          </View>
        </View>

        <View style={styles.bankrollRow}>
          <Text style={styles.bankrollText}>
            {strategy.stakeAsPercentOfBankroll}% of bankroll
          </Text>
        </View>
      </LinearGradient>

      {/* Tabs */}
      <View style={styles.tabs}>
        {['bets', 'selection'].map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab === 'bets' ? `Bets (${strategy.bets?.length || 0})` : 'Top Selection'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {activeTab === 'bets' ? (
        <View>
          {strategy.bets?.length > 0 ? (
            strategy.bets.map((bet, i) => (
              <BetItem
                key={i}
                bet={bet}
                isPremium={isPremium}
                onPlace={onPlaceBet}
              />
            ))
          ) : (
            <View style={styles.noBets}>
              <Text style={styles.noBetsText}>
                No bets meet current risk criteria.
              </Text>
              <Text style={styles.noBetsSubtext}>
                Try switching to a more aggressive profile.
              </Text>
            </View>
          )}
        </View>
      ) : (
        <View style={styles.selectionList}>
          {strategy.topSelection?.map((horse, i) => (
            <View key={i} style={styles.selectionItem}>
              <View style={[styles.selectionRank, {
                backgroundColor: i === 0 ? Colors.gold : i === 1 ? '#6B7280' : '#78350F',
              }]}>
                <Text style={styles.selectionRankText}>#{i + 1}</Text>
              </View>
              <View style={styles.selectionInfo}>
                <Text style={styles.selectionName}>{horse.name}</Text>
                <Text style={styles.selectionStats}>
                  Score: {horse.osharScore} · Win: {horse.winProbability}%
                </Text>
              </View>
              {horse.valueBetTag && (
                <View style={[
                  styles.selectionTag,
                  {
                    backgroundColor: horse.valueBetTag === 'VALUE BET'
                      ? Colors.valueBg : Colors.fairBg,
                  },
                ]}>
                  <Text style={[
                    styles.selectionTagText,
                    { color: horse.valueBetTag === 'VALUE BET' ? Colors.value : Colors.primary },
                  ]}>
                    {horse.valueBetTag}
                  </Text>
                </View>
              )}
            </View>
          ))}
        </View>
      )}

      {/* Disclaimer */}
      <View style={styles.disclaimer}>
        <Text style={styles.disclaimerText}>{strategy.disclaimer}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  strategyHeader: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    ...Shadow.md,
  },
  strategyMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  profileLabel: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  riskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  riskIcon: {
    fontSize: FontSize.sm,
  },
  riskLevel: {
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  stakesSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  stakeItem: {
    alignItems: 'flex-end',
  },
  stakeValue: {
    fontSize: FontSize.lg,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  stakeItemLabel: {
    fontSize: 10,
    color: Colors.textMuted,
    letterSpacing: 0.5,
  },
  stakeDivider: {
    width: 1,
    height: 32,
    backgroundColor: Colors.surfaceBorder,
  },
  bankrollRow: {
    borderTopWidth: 1,
    borderTopColor: Colors.surfaceBorder,
    paddingTop: Spacing.xs,
  },
  bankrollText: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.md,
    padding: 3,
    marginBottom: Spacing.md,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.xs,
    alignItems: 'center',
    borderRadius: BorderRadius.sm,
  },
  tabActive: {
    backgroundColor: Colors.primary,
  },
  tabText: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  tabTextActive: {
    color: Colors.textPrimary,
  },
  betItem: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderLeftWidth: 3,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  betHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  betTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
  betTypeText: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  betStakeRow: {
    flex: 1,
    alignItems: 'center',
  },
  betStakeLabel: {
    fontSize: 9,
    color: Colors.textMuted,
    letterSpacing: 0.5,
  },
  betStake: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  betReturnRow: {
    alignItems: 'flex-end',
  },
  betReturnLabel: {
    fontSize: 9,
    color: Colors.textMuted,
    letterSpacing: 0.5,
  },
  betReturn: {
    fontSize: FontSize.md,
    fontWeight: '700',
  },
  betHorses: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 3,
  },
  betOdds: {
    fontSize: FontSize.xs,
    color: Colors.gold,
    marginBottom: 3,
  },
  betRationale: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
    fontStyle: 'italic',
  },
  betFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  confidenceBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
  },
  confidenceText: {
    fontSize: 10,
    fontWeight: '600',
  },
  placeButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.md,
  },
  placeButtonText: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  selectionList: {
    gap: Spacing.sm,
  },
  selectionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  selectionRank: {
    width: 30,
    height: 30,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectionRankText: {
    fontSize: FontSize.xs,
    fontWeight: '800',
    color: Colors.textInverse,
  },
  selectionInfo: {
    flex: 1,
  },
  selectionName: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  selectionStats: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  selectionTag: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
  },
  selectionTagText: {
    fontSize: 10,
    fontWeight: '700',
  },
  noBets: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  noBetsText: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  noBetsSubtext: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    marginTop: Spacing.xs,
  },
  disclaimer: {
    marginTop: Spacing.md,
    padding: Spacing.md,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  disclaimerText: {
    fontSize: 10,
    color: Colors.textMuted,
    textAlign: 'center',
    fontStyle: 'italic',
    lineHeight: 15,
  },
  emptyState: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
  },
});
