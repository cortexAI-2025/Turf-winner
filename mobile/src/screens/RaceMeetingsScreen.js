/**
 * OSHAR MAARIF - Screen 1: Race Meetings
 * Daily ZEturf race meetings list
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  RefreshControl, ActivityIndicator, StatusBar
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize, BorderRadius, Shadow, getDifficultyColor } from '../theme/colors';
import { getMeetings } from '../services/api';

const FILTER_OPTIONS = ['All', 'Easy', 'Medium', 'Hard'];

function RaceRow({ race, onPress }) {
  const diffColor = getDifficultyColor(race.difficulty);
  const valueBets = race.summary?.valueBetsCount || 0;

  return (
    <TouchableOpacity style={styles.raceRow} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.raceTimeCol}>
        <Text style={styles.raceTime}>{race.time}</Text>
        <Text style={styles.raceNumber}>R{race.raceNumber}</Text>
      </View>

      <View style={styles.raceCenterCol}>
        <Text style={styles.raceName} numberOfLines={1}>{race.name}</Text>
        <View style={styles.raceMeta}>
          <Text style={styles.raceMetaText}>{race.distance}m</Text>
          <Text style={styles.raceMetaDot}>·</Text>
          <Text style={styles.raceMetaText}>{race.surface}</Text>
          <Text style={styles.raceMetaDot}>·</Text>
          <Text style={styles.raceMetaText}>{race.horseCount} horses</Text>
        </View>
      </View>

      <View style={styles.raceRightCol}>
        <View style={[styles.diffBadge, { backgroundColor: diffColor + '25', borderColor: diffColor }]}>
          <Text style={[styles.diffText, { color: diffColor }]}>{race.difficulty}</Text>
        </View>
        {valueBets > 0 && (
          <View style={styles.valueBetPill}>
            <Text style={styles.valueBetPillText}>{valueBets} VALUE</Text>
          </View>
        )}
      </View>

      <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
    </TouchableOpacity>
  );
}

function MeetingCard({ meeting, onRacePress }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <View style={styles.meetingCard}>
      <TouchableOpacity
        style={styles.meetingHeader}
        onPress={() => setCollapsed(!collapsed)}
        activeOpacity={0.8}
      >
        <View style={styles.meetingHeaderLeft}>
          <View style={styles.countryBadge}>
            <Text style={styles.countryText}>{meeting.country}</Text>
          </View>
          <View>
            <Text style={styles.meetingName}>{meeting.track.name}</Text>
            <Text style={styles.meetingDate}>
              {new Date(meeting.date).toLocaleDateString('fr-FR', {
                weekday: 'long', day: 'numeric', month: 'long'
              })}
            </Text>
          </View>
        </View>
        <View style={styles.meetingHeaderRight}>
          <View style={styles.zeturLogo}>
            <Text style={styles.zeturLogoText}>ZEturf</Text>
          </View>
          <Text style={styles.raceCountText}>{meeting.raceCount} races</Text>
          <Ionicons
            name={collapsed ? 'chevron-down' : 'chevron-up'}
            size={16}
            color={Colors.textMuted}
          />
        </View>
      </TouchableOpacity>

      {!collapsed && meeting.races?.map(race => (
        <RaceRow
          key={race.raceId}
          race={race}
          onPress={() => onRacePress(meeting, race)}
        />
      ))}
    </View>
  );
}

export default function RaceMeetingsScreen({ navigation }) {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('All');

  const loadMeetings = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const response = await getMeetings();
      if (response.success) {
        setMeetings(response.data);
        setError(null);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadMeetings();
  }, []);

  const filteredMeetings = meetings.map(meeting => ({
    ...meeting,
    races: meeting.races?.filter(r =>
      filter === 'All' || r.difficulty === filter
    ),
  })).filter(m => m.races?.length > 0);

  const handleRacePress = (meeting, race) => {
    navigation.navigate('RaceAnalysis', {
      meetingId: meeting.id,
      raceId: race.raceId,
      raceName: race.raceName,
    });
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading ZEturf races...</Text>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.centered}>
        <Ionicons name="alert-circle" size={48} color={Colors.risk} />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => loadMeetings()}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      {/* Header */}
      <LinearGradient
        colors={['#111827', '#0A0E1A']}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.appName}>OSHAR MAARIF</Text>
            <Text style={styles.headerSubtitle}>AI Horse Racing · ZEturf</Text>
          </View>
          <TouchableOpacity
            style={styles.refreshButton}
            onPress={() => loadMeetings(true)}
          >
            <Ionicons name="refresh" size={20} color={Colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Date strip */}
        <Text style={styles.todayLabel}>
          {new Date().toLocaleDateString('fr-FR', {
            weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
          })}
        </Text>
      </LinearGradient>

      {/* Filter bar */}
      <View style={styles.filterBar}>
        {FILTER_OPTIONS.map(opt => (
          <TouchableOpacity
            key={opt}
            style={[styles.filterChip, filter === opt && styles.filterChipActive]}
            onPress={() => setFilter(opt)}
          >
            <Text style={[styles.filterText, filter === opt && styles.filterTextActive]}>
              {opt}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Meetings list */}
      <FlatList
        data={filteredMeetings}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadMeetings(true)}
            tintColor={Colors.primary}
          />
        }
        renderItem={({ item }) => (
          <MeetingCard
            meeting={item}
            onRacePress={handleRacePress}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="calendar-outline" size={48} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>No races found</Text>
            <Text style={styles.emptySubtitle}>Try a different filter</Text>
          </View>
        }
      />

      {/* Legal disclaimer */}
      <View style={styles.legalBanner}>
        <Text style={styles.legalText}>
          This app provides probabilistic analysis only. Gambling involves risk.
          Play responsibly. 18+
        </Text>
      </View>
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
    gap: Spacing.md,
  },
  header: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surfaceBorder,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.xs,
  },
  appName: {
    fontSize: FontSize.xxl,
    fontWeight: '900',
    color: Colors.textPrimary,
    letterSpacing: 1,
  },
  headerSubtitle: {
    fontSize: FontSize.xs,
    color: Colors.primary,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  refreshButton: {
    padding: Spacing.xs,
  },
  todayLabel: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    textTransform: 'capitalize',
  },
  filterBar: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.xs,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surfaceBorder,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterText: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  filterTextActive: {
    color: Colors.textPrimary,
  },
  list: {
    padding: Spacing.md,
    gap: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  meetingCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    ...Shadow.sm,
  },
  meetingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
    backgroundColor: Colors.surfaceElevated,
  },
  meetingHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  countryBadge: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  countryText: {
    fontSize: FontSize.xs,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  meetingName: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  meetingDate: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    textTransform: 'capitalize',
  },
  meetingHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  zeturLogo: {
    backgroundColor: '#1a1a2e',
    borderRadius: BorderRadius.sm,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  zeturLogoText: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.primary,
  },
  raceCountText: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  raceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.surfaceBorder,
    gap: Spacing.sm,
  },
  raceTimeCol: {
    width: 44,
    alignItems: 'center',
  },
  raceTime: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  raceNumber: {
    fontSize: 10,
    color: Colors.textMuted,
  },
  raceCenterCol: {
    flex: 1,
  },
  raceName: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  raceMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 2,
  },
  raceMetaText: {
    fontSize: 10,
    color: Colors.textSecondary,
  },
  raceMetaDot: {
    fontSize: 10,
    color: Colors.textMuted,
  },
  raceRightCol: {
    alignItems: 'flex-end',
    gap: 3,
  },
  diffBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
  diffText: {
    fontSize: 10,
    fontWeight: '700',
  },
  valueBetPill: {
    backgroundColor: Colors.valueBg,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  valueBetPillText: {
    fontSize: 9,
    color: Colors.value,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  loadingText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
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
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    gap: Spacing.sm,
  },
  emptyTitle: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  emptySubtitle: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
  },
  legalBanner: {
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.surfaceBorder,
    padding: Spacing.sm,
  },
  legalText: {
    fontSize: 10,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 14,
  },
});
