/**
 * OSHAR MAARIF - Horse Card Component
 * Displays a single horse's full analysis
 */

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Animated
} from 'react-native';
import { Colors, Spacing, FontSize, BorderRadius, Shadow, getScoreColor } from '../theme/colors';
import OsharScoreBar from './OsharScoreBar';
import ValueBadge from './ValueBadge';

function ProbabilityPill({ label, value, color }) {
  return (
    <View style={[styles.probPill, { borderColor: color }]}>
      <Text style={[styles.probValue, { color }]}>{value}%</Text>
      <Text style={styles.probLabel}>{label}</Text>
    </View>
  );
}

function FormDot({ position }) {
  const color = position === 1 ? Colors.value
    : position <= 3 ? Colors.gold
    : position <= 6 ? Colors.primary
    : Colors.riskLight;

  return (
    <View style={[styles.formDot, { backgroundColor: color }]}>
      <Text style={styles.formDotText}>{position}</Text>
    </View>
  );
}

export default function HorseCard({ horse, rank, isExpanded: defaultExpanded = false, isPremium = false }) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const scoreColor = getScoreColor(horse.osharScore);

  const rankBg = rank === 1 ? Colors.gold
    : rank === 2 ? '#9CA3AF'
    : rank === 3 ? '#92400E'
    : Colors.surfaceBorder;

  return (
    <TouchableOpacity
      style={[styles.card, rank === 1 && styles.cardTop]}
      onPress={() => setExpanded(!expanded)}
      activeOpacity={0.85}
    >
      {/* Header row */}
      <View style={styles.header}>
        <View style={[styles.rankBadge, { backgroundColor: rankBg }]}>
          <Text style={styles.rankText}>#{rank}</Text>
        </View>

        <View style={styles.horseInfo}>
          <View style={styles.horseNameRow}>
            <Text style={styles.horseName} numberOfLines={1}>{horse.name}</Text>
            {horse.number && (
              <View style={styles.numberBadge}>
                <Text style={styles.numberText}>{horse.number}</Text>
              </View>
            )}
          </View>
          <Text style={styles.jockeyTrainer}>
            {horse.jockey?.name} · {horse.trainer?.name}
          </Text>
        </View>

        <View style={styles.rightColumn}>
          <Text style={[styles.odds, { color: Colors.gold }]}>@{horse.odds}</Text>
          {horse.valueBet && (
            <ValueBadge tag={horse.valueBet.tag} size="sm" />
          )}
        </View>
      </View>

      {/* Score bar (compact) */}
      <View style={styles.scoreRow}>
        <OsharScoreBar score={horse.osharScore} compact />
      </View>

      {/* Probabilities */}
      <View style={styles.probsRow}>
        <ProbabilityPill label="WIN" value={horse.winProbability} color={scoreColor} />
        <ProbabilityPill label="TOP 3" value={horse.top3Probability} color={Colors.primary} />
        <ProbabilityPill label="TOP 5" value={horse.top5Probability} color={Colors.textSecondary} />
      </View>

      {/* Expanded details */}
      {expanded && (
        <View style={styles.details}>
          <View style={styles.divider} />

          {/* Full OSHAR breakdown */}
          <Text style={styles.detailsTitle}>OSHAR Score Breakdown</Text>
          {isPremium ? (
            <OsharScoreBar score={horse.osharScore} breakdown={horse.breakdown} />
          ) : (
            <View style={styles.premiumBlur}>
              <Text style={styles.premiumText}>Premium feature</Text>
              <Text style={styles.premiumSub}>Upgrade to see full breakdown</Text>
            </View>
          )}

          {/* Recent form */}
          <Text style={styles.detailsTitle}>Recent Form</Text>
          <View style={styles.formRow}>
            {(horse.recentForm || []).slice(0, 5).map((pos, i) => (
              <FormDot key={i} position={pos} />
            ))}
          </View>

          {/* Horse stats */}
          <View style={styles.statsGrid}>
            <StatItem label="Age" value={`${horse.age}y`} />
            <StatItem label="Sex" value={horse.sex} />
            <StatItem label="Weight" value={`${horse.weight}kg`} />
            <StatItem label="Wins" value={`${horse.totalWins}/${horse.totalRaces}`} />
            <StatItem label="Distance Fit" value={`${horse.distanceFit?.toFixed(0)}%`} />
            <StatItem label="Surface Fit" value={`${horse.surfaceFit?.toFixed(0)}%`} />
          </View>

          {/* Value bet detail */}
          {horse.valueBet && isPremium && (
            <View style={styles.valueBetDetail}>
              <ValueBadge
                tag={horse.valueBet.tag}
                valueRatio={horse.valueBet.valueRatio}
                expectedValue={horse.valueBet.expectedValue}
              />
              <Text style={styles.marketVsAI}>
                Market: {horse.valueBet.marketImplied}% · AI: {horse.winProbability}%
              </Text>
            </View>
          )}
        </View>
      )}

      <Text style={styles.expandHint}>{expanded ? '▲ Less' : '▼ Details'}</Text>
    </TouchableOpacity>
  );
}

function StatItem({ label, value }) {
  return (
    <View style={styles.statItem}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    ...Shadow.sm,
  },
  cardTop: {
    borderColor: Colors.gold,
    borderWidth: 1.5,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  rankBadge: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  rankText: {
    fontSize: FontSize.xs,
    fontWeight: '800',
    color: Colors.textInverse,
  },
  horseInfo: {
    flex: 1,
  },
  horseNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  horseName: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.textPrimary,
    flex: 1,
  },
  numberBadge: {
    backgroundColor: Colors.surfaceBorder,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  numberText: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  jockeyTrainer: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  rightColumn: {
    alignItems: 'flex-end',
    gap: 4,
  },
  odds: {
    fontSize: FontSize.lg,
    fontWeight: '800',
  },
  scoreRow: {
    marginBottom: Spacing.sm,
  },
  probsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: Spacing.xs,
  },
  probPill: {
    flex: 1,
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.xs,
    alignItems: 'center',
    backgroundColor: Colors.surfaceElevated,
  },
  probValue: {
    fontSize: FontSize.md,
    fontWeight: '800',
  },
  probLabel: {
    fontSize: 10,
    color: Colors.textMuted,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  expandHint: {
    textAlign: 'center',
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    marginTop: Spacing.sm,
  },
  details: {
    marginTop: Spacing.xs,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.surfaceBorder,
    marginVertical: Spacing.md,
  },
  detailsTitle: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    color: Colors.textSecondary,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: Spacing.sm,
  },
  formRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginBottom: Spacing.md,
  },
  formDot: {
    width: 26,
    height: 26,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formDotText: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    color: Colors.textInverse,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginBottom: Spacing.md,
  },
  statItem: {
    width: '30%',
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    alignItems: 'center',
  },
  statValue: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  statLabel: {
    fontSize: 10,
    color: Colors.textMuted,
    marginTop: 2,
  },
  valueBetDetail: {
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.sm,
  },
  marketVsAI: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  premiumBlur: {
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.gold,
    marginBottom: Spacing.md,
  },
  premiumText: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: Colors.gold,
  },
  premiumSub: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    marginTop: 2,
  },
});
