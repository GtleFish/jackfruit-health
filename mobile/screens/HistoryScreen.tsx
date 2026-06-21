import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  TextInput, StyleSheet, SafeAreaView, StatusBar,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { BottomNavBar } from '../components/BottomNavBar';
import { colors } from '../theme/colors';
import { iconPaths } from '../theme/icons';
import { getHistory, HistoryItem } from '../services/api';

type TabName = 'home' | 'scan' | 'history' | 'handbook';

interface HistoryScreenProps {
  onTabPress: (tab: TabName) => void;
}

function formatDate(iso: string): string {
  const [datePart, timePart] = iso.split(' ');
  if (!datePart) return iso;
  const [y, m, d] = datePart.split('-');
  return `${d}/${m}/${y} ${timePart?.slice(0, 5) ?? ''}`;
}

const filterOptions = ['Tất cả', 'Bệnh', 'Khoẻ'];

export function HistoryScreen({ onTabPress }: HistoryScreenProps) {
  const [items, setItems]           = useState<HistoryItem[]>([]);
  const [loading, setLoading]       = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError]           = useState<string | null>(null);
  const [searchText, setSearchText] = useState('');
  const [activeFilter, setActiveFilter] = useState('Tất cả');

  const fetchHistory = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const data = await getHistory(100, 0);
      setItems(data.items);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Không thể tải lịch sử');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchHistory(); }, [fetchHistory]);

  const filtered = items.filter((r) => {
    const matchSearch = r.label.toLowerCase().includes(searchText.toLowerCase());
    const matchFilter =
      activeFilter === 'Tất cả' ? true :
      activeFilter === 'Bệnh'   ? r.is_healthy === 0 :
                                  r.is_healthy === 1;
    return matchSearch && matchFilter;
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.bgMain} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Svg width={18} height={12} viewBox="0 0 18 12" fill="none">
            <Path d={iconPaths.leaf} fill={colors.primary} />
          </Svg>
          <Text style={styles.headerTitle}>Lịch sử quét</Text>
        </View>
        <TouchableOpacity onPress={() => fetchHistory(true)}>
          <Text style={styles.refreshBtn}>Làm mới</Text>
        </TouchableOpacity>
      </View>

      {/* Search + Filter */}
      <View style={styles.stickyControls}>
        <View style={styles.searchBar}>
          <Svg width={16} height={16} viewBox="0 0 18 18" fill="none">
            <Path d="M17 16L13.2 12.2C14.3 10.9 15 9.2 15 7.5C15 3.36 11.64 0 7.5 0C3.36 0 0 3.36 0 7.5C0 11.64 3.36 15 7.5 15C9.2 15 10.77 14.42 12.07 13.45L16 17.33L17 16ZM7.5 13C4.47 13 2 10.53 2 7.5C2 4.47 4.47 2 7.5 2C10.53 2 13 4.47 13 7.5C13 10.53 10.53 13 7.5 13Z" fill={colors.textLight} />
          </Svg>
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm kiếm..."
            placeholderTextColor={colors.textGray}
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterContent}>
          {filterOptions.map((opt) => {
            const isActive = activeFilter === opt;
            return (
              <TouchableOpacity
                key={opt}
                style={[styles.filterChip, isActive && styles.filterChipActive]}
                onPress={() => setActiveFilter(opt)}
              >
                <Text style={[styles.filterChipText, isActive && styles.filterChipTextActive]}>{opt}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => fetchHistory()}>
            <Text style={styles.retryBtnText}>Thử lại</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchHistory(true)} colors={[colors.primary]} />}
        >
          {filtered.length === 0 ? (
            <View style={styles.center}>
              <Text style={styles.emptyText}>Chưa có lịch sử quét</Text>
            </View>
          ) : (
            <View style={styles.historyList}>
              {filtered.map((item, idx) => (
                <React.Fragment key={item.id}>
                  <View style={styles.histItem}>
                    {/* Màu chấm */}
                    <View style={[styles.dot, { backgroundColor: item.is_healthy ? colors.primary : colors.error }]} />
                    <View style={styles.histContent}>
                      <Text style={styles.histTitle}>{item.label}</Text>
                      <Text style={styles.histDate}>{formatDate(item.scanned_at)}</Text>
                    </View>
                    <View style={styles.histRight}>
                      <View style={[styles.histBadge, {
                        backgroundColor: item.is_healthy
                          ? 'rgba(0,108,78,0.1)'
                          : 'rgba(186,26,26,0.1)',
                      }]}>
                        <Text style={[styles.histBadgeText, {
                          color: item.is_healthy ? colors.primary : colors.error,
                        }]}>
                          {item.confidence.toFixed(0)}% {item.is_healthy ? 'Khoẻ' : 'Bệnh'}
                        </Text>
                      </View>
                    </View>
                  </View>
                  {idx < filtered.length - 1 && <View style={styles.divider} />}
                </React.Fragment>
              ))}
            </View>
          )}
        </ScrollView>
      )}

      <BottomNavBar activeTab="history" onTabPress={onTabPress} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea:         { flex: 1, backgroundColor: colors.bgMain },
  header:           { height: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: colors.border },
  headerLeft:       { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerTitle:      { fontSize: 20, color: colors.primary, fontWeight: '700' },
  refreshBtn:       { fontSize: 14, color: colors.primary, fontWeight: '500' },
  stickyControls:   { backgroundColor: colors.bgMain, paddingHorizontal: 16, paddingTop: 12, gap: 10, borderBottomWidth: 1, borderBottomColor: 'rgba(190,201,195,0.3)' },
  searchBar:        { backgroundColor: colors.bgCard, borderRadius: 12, borderWidth: 1, borderColor: colors.border, height: 44, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 8 },
  searchInput:      { flex: 1, fontSize: 15, color: colors.textDark, paddingVertical: 0 },
  filterContent:    { gap: 8, paddingBottom: 12 },
  filterChip:       { backgroundColor: colors.bgGray, borderRadius: 9999, paddingHorizontal: 18, paddingVertical: 7, borderWidth: 1, borderColor: 'rgba(190,201,195,0.3)' },
  filterChipActive: { backgroundColor: colors.primaryMed, borderColor: 'transparent' },
  filterChipText:   { fontSize: 13, color: colors.textMed, fontWeight: '500' },
  filterChipTextActive: { color: colors.mintLight },
  scroll:           { flex: 1 },
  scrollContent:    { padding: 16, paddingBottom: 24 },
  center:           { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 12 },
  errorText:        { fontSize: 14, color: colors.error, textAlign: 'center' },
  emptyText:        { fontSize: 14, color: colors.textMed },
  retryBtn:         { backgroundColor: colors.primary, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 },
  retryBtnText:     { color: colors.white, fontWeight: '600' },
  historyList:      { backgroundColor: colors.bgMain, borderRadius: 12, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  histItem:         { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  dot:              { width: 10, height: 10, borderRadius: 5, flexShrink: 0 },
  histContent:      { flex: 1, gap: 2 },
  histTitle:        { fontSize: 15, color: colors.textDark, fontWeight: '500' },
  histDate:         { fontSize: 11, color: colors.textLight, fontWeight: '500', letterSpacing: 0.3 },
  histRight:        { alignItems: 'flex-end' },
  histBadge:        { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 },
  histBadgeText:    { fontSize: 11, fontWeight: '700', letterSpacing: 0.3 },
  divider:          { height: 1, backgroundColor: colors.border, marginHorizontal: 14 },
});
