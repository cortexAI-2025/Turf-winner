/**
 * Value Bet indicator badge
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, FontSize, BorderRadius, getValueColor } from '../theme/colors';

export default function ValueBadge({ tag, valueRatio, expectedValue, size = 'md' }) {
  const color = getValueColor(tag);
  const bgColor = tag === 'VALUE BET' ? Colors.valueBg
    : tag === 'OVERVALUED' ? Colors.riskBg
    : Colors.fairBg;

  const isSmall = size === 'sm';

  return (
    <View style={[
      styles.badge,
      { backgroundColor: bgColor, borderColor: color },
      isSmall && styles.badgeSmall,
    ]}>
      <Text style={[styles.text, { color }, isSmall && styles.textSmall]}>
        {tag}
      </Text>
      {!isSmall && valueRatio !== undefined && (
        <Text style={[styles.ratio, { color }]}>
          ×{valueRatio.toFixed(2)}
        </Text>
      )}
      {!isSmall && expectedValue !== undefined && (
        <Text style={[styles.ev, { color: expectedValue > 0 ? Colors.value : Colors.risk }]}>
          EV: {expectedValue > 0 ? '+' : ''}{(expectedValue * 100).toFixed(0)}%
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  badgeSmall: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
  },
  text: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  textSmall: {
    fontSize: 10,
  },
  ratio: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 1,
  },
  ev: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 1,
  },
});
