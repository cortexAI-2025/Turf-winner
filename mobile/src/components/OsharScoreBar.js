/**
 * OSHAR Score visualization component
 * Animated segmented bar showing score breakdown
 */

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Colors, Spacing, FontSize, BorderRadius, getScoreColor } from '../theme/colors';

function ScoreSegment({ label, score, weight, color, delay }) {
  const widthAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(widthAnim, {
      toValue: score,
      duration: 600,
      delay,
      useNativeDriver: false,
    }).start();
  }, [score]);

  return (
    <View style={styles.segmentContainer}>
      <View style={styles.segmentHeader}>
        <Text style={styles.segmentLabel}>{label}</Text>
        <Text style={[styles.segmentScore, { color }]}>{score.toFixed(0)}</Text>
      </View>
      <View style={styles.segmentBarBg}>
        <Animated.View
          style={[
            styles.segmentBarFill,
            {
              backgroundColor: color,
              width: widthAnim.interpolate({
                inputRange: [0, 100],
                outputRange: ['0%', '100%'],
              }),
            },
          ]}
        />
      </View>
      <Text style={styles.weightLabel}>Weight: {(weight * 100).toFixed(0)}%</Text>
    </View>
  );
}

export default function OsharScoreBar({ score, breakdown, compact = false }) {
  const scoreColor = getScoreColor(score);
  const circleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(circleAnim, {
      toValue: score,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [score]);

  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <View style={[styles.compactBadge, { borderColor: scoreColor }]}>
          <Text style={[styles.compactScore, { color: scoreColor }]}>{score.toFixed(0)}</Text>
          <Text style={styles.compactLabel}>OSHAR</Text>
        </View>
        <View style={styles.compactBarBg}>
          <View
            style={[
              styles.compactBarFill,
              { width: `${score}%`, backgroundColor: scoreColor },
            ]}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Main score circle */}
      <View style={styles.mainScoreRow}>
        <View style={[styles.scoreBadge, { borderColor: scoreColor }]}>
          <Text style={[styles.mainScoreText, { color: scoreColor }]}>
            {score.toFixed(0)}
          </Text>
          <Text style={styles.scoreLabel}>OSHAR SCORE</Text>
        </View>

        <View style={styles.mainBar}>
          <View style={styles.mainBarBg}>
            <View style={[styles.mainBarFill, { width: `${score}%`, backgroundColor: scoreColor }]} />
          </View>
          <View style={styles.mainBarMarkers}>
            {[0, 25, 50, 75, 100].map(m => (
              <Text key={m} style={styles.markerText}>{m}</Text>
            ))}
          </View>
        </View>
      </View>

      {/* Breakdown segments */}
      {breakdown && (
        <View style={styles.breakdown}>
          <ScoreSegment
            label="Recent Performance"
            score={breakdown.recentPerformance}
            weight={0.30}
            color={Colors.primary}
            delay={100}
          />
          <ScoreSegment
            label="Race Condition Fit"
            score={breakdown.raceConditionFit}
            weight={0.25}
            color={Colors.gold}
            delay={200}
          />
          <ScoreSegment
            label="Jockey / Trainer"
            score={breakdown.jockeyTrainer}
            weight={0.15}
            color={Colors.primaryLight}
            delay={300}
          />
          <ScoreSegment
            label="Odds Value"
            score={breakdown.oddsValue}
            weight={0.30}
            color={Colors.value}
            delay={400}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: Spacing.sm,
  },
  mainScoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  scoreBadge: {
    width: 72,
    height: 72,
    borderRadius: BorderRadius.full,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    marginRight: Spacing.md,
  },
  mainScoreText: {
    fontSize: FontSize.xl,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  scoreLabel: {
    fontSize: FontSize.xs - 1,
    color: Colors.textMuted,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  mainBar: {
    flex: 1,
  },
  mainBarBg: {
    height: 8,
    backgroundColor: Colors.surfaceBorder,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  mainBarFill: {
    height: '100%',
    borderRadius: BorderRadius.full,
  },
  mainBarMarkers: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  markerText: {
    fontSize: 9,
    color: Colors.textMuted,
  },
  breakdown: {
    gap: Spacing.xs,
  },
  segmentContainer: {
    marginBottom: Spacing.xs,
  },
  segmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  segmentLabel: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  segmentScore: {
    fontSize: FontSize.xs,
    fontWeight: '700',
  },
  segmentBarBg: {
    height: 4,
    backgroundColor: Colors.surfaceBorder,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  segmentBarFill: {
    height: '100%',
    borderRadius: BorderRadius.full,
  },
  weightLabel: {
    fontSize: 9,
    color: Colors.textMuted,
    marginTop: 2,
    textAlign: 'right',
  },
  // Compact variant
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  compactBadge: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
  },
  compactScore: {
    fontSize: FontSize.sm,
    fontWeight: '800',
  },
  compactLabel: {
    fontSize: 7,
    color: Colors.textMuted,
    fontWeight: '600',
  },
  compactBarBg: {
    flex: 1,
    height: 5,
    backgroundColor: Colors.surfaceBorder,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  compactBarFill: {
    height: '100%',
    borderRadius: BorderRadius.full,
  },
});
