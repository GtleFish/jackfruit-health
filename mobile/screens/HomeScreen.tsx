import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, SafeAreaView, StatusBar,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { BottomNavBar } from '../components/BottomNavBar';
import { colors } from '../theme/colors';
import { iconPaths } from '../theme/icons';
import { getHistory, HistoryItem } from '../services/api';

type TabName = 'home' | 'scan' | 'history' | 'handbook';

interface HomeScreenProps {
  onTabPress: (tab: TabName) => void;
}

function formatTimeAgo(iso: string): string {
  const now = Date.now();
  const then = new Date(iso.replace(' ', 'T')).getTime();
  const diff = Math.floor((now - then) / 1000);
  if (diff < 60)    return `${diff} giây trước`;
  if (diff < 3600)  return `${Math.floor(diff / 60)} phút trước`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`;
  return `${Math.floor(diff / 86400)} ngày trước`;
}

export function HomeScreen({ onTabPress }: HomeScreenProps) {
  const [recentScans, setRecentScans] = useState<HistoryItem[]>([]);
  const [todayCount, setTodayCount] = useState(0);

  useEffect(() => {
    getHistory(20, 0).then((data) => {
      setRecentScans(data.items.slice(0, 5));
      const today = new Date().toISOString().slice(0, 10);
      setTodayCount(data.items.filter((i) => i.scanned_at.startsWith(today)).length);
    }).catch(() => {});
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primaryMed} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Svg width={18} height={12} viewBox="0 0 18 12" fill="none">
            <Path d={iconPaths.leaf} fill={colors.mintLight} />
          </Svg>
          <Text style={styles.headerTitle}>Mít Health</Text>
        </View>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Greeting */}
        <View style={styles.greetingCard}>
          <View style={styles.greetingBlur} />
          <Text style={styles.greetingTitle}>Xin chào 👋</Text>
          <View style={styles.greetingBadge}>
            <Svg width={13} height={14} viewBox="0 0 13.3333 14" fill="none">
              <Path d="M1.08333 8.68333L0 7.9L3.33333 2.56667L5.33333 4.9L8 0.566667L10 3.56667L12.25 0L13.3333 0.783333L10.0333 6.01667L8.05 3.03333L5.51667 7.15L3.5 4.8L1.08333 8.68333Z" fill="white" />
            </Svg>
            <Text style={styles.greetingBadgeText}>
              Hôm nay: {todayCount} lượt quét
            </Text>
          </View>
        </View>

        {/* Quick actions */}
        <View style={styles.actionGrid}>
          <TouchableOpacity style={styles.actionPrimary} onPress={() => onTabPress('scan')} activeOpacity={0.85}>
            <View style={styles.actionIconCirclePrimary}>
              <Svg width={27} height={24} viewBox="0 0 26.6667 24" fill="none">
                <Path d={iconPaths.camera} fill="rgba(255,255,255,0.8)" />
              </Svg>
            </View>
            <Text style={styles.actionLabelPrimary}>Quét ngay</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionSecondary} onPress={() => onTabPress('history')} activeOpacity={0.85}>
            <View style={styles.actionIconCircleGreen}>
              <Svg width={18} height={18} viewBox="0 0 18 18" fill="none">
                <Path d="M9 0a9 9 0 1 0 0 18A9 9 0 0 0 9 0zm.5 9.7V4.5H8v5.8l3.9 2.4.8-1.3-3.2-1.7z" fill={colors.primary} />
              </Svg>
            </View>
            <Text style={styles.actionLabelSecondary}>Lịch sử</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionSecondary} onPress={() => onTabPress('handbook')} activeOpacity={0.85}>
            <View style={styles.actionIconCircleGray}>
              <Svg width={29} height={21} viewBox="0 0 29.3333 21.3333" fill="none">
                <Path d={iconPaths.handbook} fill={colors.textMed} />
              </Svg>
            </View>
            <Text style={styles.actionLabelMuted}>Cẩm nang</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionSecondary} activeOpacity={0.85}>
            <View style={styles.actionIconCircleGray}>
              <Svg width={21} height={21} viewBox="0 0 21.3333 21.3333" fill="none">
                <Path d={iconPaths.stats} fill={colors.textMed} />
              </Svg>
            </View>
            <Text style={styles.actionLabelMuted}>Thống kê</Text>
          </TouchableOpacity>
        </View>

        {/* Recent scans */}
        <View style={styles.recentSection}>
          <View style={styles.recentHeader}>
            <Text style={styles.recentTitle}>Lượt quét gần đây</Text>
            <TouchableOpacity onPress={() => onTabPress('history')}>
              <Text style={styles.viewAllBtn}>Xem tất cả</Text>
            </TouchableOpacity>
          </View>

          {recentScans.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>Chưa có lịch sử. Bắt đầu quét ngay!</Text>
            </View>
          ) : (
            recentScans.map((item) => (
              <View key={item.id} style={styles.scanCard}>
                <View style={[styles.scanDot, { backgroundColor: item.is_healthy ? colors.primary : colors.error }]} />
                <View style={styles.scanCardContent}>
                  <View style={styles.scanCardRow}>
                    <View style={[styles.scanCardBadge, {
                      backgroundColor: item.is_healthy ? colors.mint : '#ffdad6',
                    }]}>
                      <Text style={[styles.scanCardBadgeText, {
                        color: item.is_healthy ? colors.primaryActive : '#93000a',
                      }]}>
                        {item.label.toUpperCase()}
                      </Text>
                    </View>
                    <Text style={styles.scanCardTime}>{formatTimeAgo(item.scanned_at)}</Text>
                  </View>
                  <Text style={styles.scanCardAccuracy}>
                    Độ chính xác:{' '}
                    <Text style={[styles.scanCardAccuracyValue, { color: item.is_healthy ? colors.primary : colors.error }]}>
                      {item.confidence.toFixed(0)}%
                    </Text>
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => onTabPress('scan')} activeOpacity={0.85}>
        <Svg width={20} height={20} viewBox="0 0 19.9479 19.9479" fill="none">
          <Path d={iconPaths.plus} fill="white" />
        </Svg>
      </TouchableOpacity>

      <BottomNavBar activeTab="home" onTabPress={onTabPress} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea:                { flex: 1, backgroundColor: colors.bgMain },
  header:                  { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.primaryMed, height: 48, paddingHorizontal: 16 },
  headerLeft:              { flexDirection: 'row', alignItems: 'center', gap: 16 },
  headerTitle:             { fontSize: 22, color: colors.white, fontWeight: '700' },
  scroll:                  { flex: 1 },
  scrollContent:           { paddingHorizontal: 16, paddingTop: 24, paddingBottom: 100, gap: 24 },
  greetingCard:            { backgroundColor: colors.primary, borderRadius: 12, minHeight: 140, padding: 16, paddingTop: 50, justifyContent: 'flex-end', overflow: 'hidden' },
  greetingBlur:            { position: 'absolute', width: 128, height: 128, borderRadius: 64, backgroundColor: '#006c4e', opacity: 0.2, top: -40, right: -40 },
  greetingTitle:           { fontSize: 28, color: colors.white, fontWeight: '600', lineHeight: 36, marginBottom: 8 },
  greetingBadge:           { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.1)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', borderRadius: 9999, paddingHorizontal: 13, paddingVertical: 5, alignSelf: 'flex-start', gap: 8 },
  greetingBadgeText:       { fontSize: 14, color: colors.white, fontWeight: '500' },
  actionGrid:              { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  actionPrimary:           { width: '47%', height: 140, backgroundColor: colors.primaryMed, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  actionSecondary:         { width: '47%', height: 140, backgroundColor: colors.white, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
  actionIconCirclePrimary: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  actionIconCircleGreen:   { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(0,84,64,0.1)', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  actionIconCircleGray:    { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.bgMuted, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  actionLabelPrimary:      { fontSize: 16, color: colors.white, fontWeight: '500' },
  actionLabelSecondary:    { fontSize: 16, color: colors.primary, fontWeight: '500' },
  actionLabelMuted:        { fontSize: 16, color: colors.textMed, fontWeight: '500' },
  recentSection:           { gap: 12 },
  recentHeader:            { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  recentTitle:             { fontSize: 20, color: colors.textDark, fontWeight: '500' },
  viewAllBtn:              { fontSize: 14, color: colors.primary },
  emptyCard:               { backgroundColor: colors.bgCard, borderRadius: 12, padding: 20, alignItems: 'center' },
  emptyText:               { fontSize: 14, color: colors.textMed },
  scanCard:                { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, borderRadius: 12, borderWidth: 1, borderColor: colors.border, padding: 14, gap: 12 },
  scanDot:                 { width: 10, height: 10, borderRadius: 5, flexShrink: 0 },
  scanCardContent:         { flex: 1, gap: 4 },
  scanCardRow:             { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  scanCardBadge:           { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 },
  scanCardBadgeText:       { fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
  scanCardTime:            { fontSize: 12, color: colors.textMed },
  scanCardAccuracy:        { fontSize: 13, color: colors.textDark, fontWeight: '500' },
  scanCardAccuracyValue:   { fontWeight: '700' },
  fab:                     { position: 'absolute', right: 24, bottom: 90, width: 56, height: 56, borderRadius: 28, backgroundColor: colors.primaryMed, alignItems: 'center', justifyContent: 'center', elevation: 8, zIndex: 10 },
});
