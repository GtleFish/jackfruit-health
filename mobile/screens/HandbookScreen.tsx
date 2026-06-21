import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  TextInput, StyleSheet, SafeAreaView, StatusBar, ActivityIndicator,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { BottomNavBar } from '../components/BottomNavBar';
import { colors } from '../theme/colors';
import { iconPaths } from '../theme/icons';
import { API_BASE_URL } from '../constants/api';

type TabName = 'home' | 'scan' | 'history' | 'handbook';

interface HandbookScreenProps {
  onTabPress: (tab: TabName) => void;
}

type Entry = {
  id: number; slug: string; title: string; subtitle: string;
  cause?: string; symptoms?: string; treatment?: string;
};

const CARD_COLORS: Record<string, string> = {
  'mit-khoe':  colors.primary,
  'mit-non':   '#1D9E75',
  'thoi-trai': '#D05538',
};

export function HandbookScreen({ onTabPress }: HandbookScreenProps) {
  const [entries, setEntries]       = useState<Entry[]>([]);
  const [selected, setSelected]     = useState<string | null>(null);
  const [detail, setDetail]         = useState<Entry | null>(null);
  const [loading, setLoading]       = useState(true);
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    fetch(`${API_BASE_URL}/handbook`)
      .then((r) => r.json())
      .then((data: Entry[]) => {
        setEntries(data);
        if (data.length > 0) {
          setSelected(data[0].slug);
          fetchDetail(data[0].slug);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function fetchDetail(slug: string) {
    fetch(`${API_BASE_URL}/handbook/${slug}`)
      .then((r) => r.json())
      .then((d: Entry) => setDetail(d))
      .catch(() => {});
  }

  const handleSelect = (slug: string) => {
    setSelected(slug);
    fetchDetail(slug);
  };

  const filtered = entries.filter((e) =>
    e.title.toLowerCase().includes(searchText.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.bgMain} />

      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Svg width={18} height={12} viewBox="0 0 18 12" fill="none">
            <Path d={iconPaths.leaf} fill={colors.primary} />
          </Svg>
          <Text style={styles.headerTitle}>Cẩm nang</Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      ) : (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Search */}
          <View style={styles.searchBar}>
            <Svg width={16} height={16} viewBox="0 0 18 18" fill="none">
              <Path d="M17 16L13.2 12.2C14.3 10.9 15 9.2 15 7.5C15 3.36 11.64 0 7.5 0C3.36 0 0 3.36 0 7.5C0 11.64 3.36 15 7.5 15C9.2 15 10.77 14.42 12.07 13.45L16 17.33L17 16ZM7.5 13C4.47 13 2 10.53 2 7.5C2 4.47 4.47 2 7.5 2C10.53 2 13 4.47 13 7.5C13 10.53 10.53 13 7.5 13Z" fill={colors.textMed} />
            </Svg>
            <TextInput
              style={styles.searchInput}
              placeholder="Tìm kiếm bệnh hại..."
              placeholderTextColor={colors.textLight}
              value={searchText}
              onChangeText={setSearchText}
            />
          </View>

          <Text style={styles.sectionTitle}>Cẩm nang bệnh hại</Text>
          <Text style={styles.sectionSubtitle}>Tra cứu thông tin và cách xử lý bệnh trên mít.</Text>

          {/* Grid cards */}
          <View style={styles.diseaseGrid}>
            {filtered.map((e) => {
              const isActive = selected === e.slug;
              const color = CARD_COLORS[e.slug] ?? colors.textMed;
              return (
                <TouchableOpacity
                  key={e.slug}
                  style={[styles.diseaseCard, isActive && styles.diseaseCardActive]}
                  onPress={() => handleSelect(e.slug)}
                  activeOpacity={0.8}
                >
                  <View style={[styles.diseaseIconBg, { backgroundColor: color + '22' }]}>
                    <View style={[styles.diseaseIconDot, { backgroundColor: color }]} />
                  </View>
                  <Text style={styles.diseaseCardTitle}>{e.title}</Text>
                  <Text style={styles.diseaseCardSubtitle}>{e.subtitle}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Detail */}
          {detail && (
            <View style={styles.detailCard}>
              <View style={styles.detailTitleRow}>
                <View style={[styles.detailAccent, { backgroundColor: CARD_COLORS[detail.slug] ?? colors.textMed }]} />
                <Text style={styles.detailTitle}>{detail.title}</Text>
              </View>
              {detail.cause && (
                <DetailSection heading="Nguyên nhân" dotColor="#6b3f00" content={detail.cause} />
              )}
              {detail.symptoms && (
                <DetailSection heading="Triệu chứng" dotColor={colors.error} content={detail.symptoms} />
              )}
              {detail.treatment && (
                <DetailSection heading="Cách xử lý" dotColor={colors.primary} content={detail.treatment} />
              )}
            </View>
          )}
        </ScrollView>
      )}

      <BottomNavBar activeTab="handbook" onTabPress={onTabPress} />
    </SafeAreaView>
  );
}

function DetailSection({ heading, dotColor, content }: { heading: string; dotColor: string; content: string }) {
  return (
    <View style={ds.section}>
      <View style={ds.header}>
        <View style={[ds.dot, { backgroundColor: dotColor }]} />
        <Text style={ds.heading}>{heading}</Text>
      </View>
      <View style={ds.borderLeft}>
        <Text style={ds.content}>{content}</Text>
      </View>
    </View>
  );
}

const ds = StyleSheet.create({
  section:    { gap: 8 },
  header:     { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot:        { width: 8, height: 8, borderRadius: 4 },
  heading:    { fontSize: 15, color: colors.textDark, fontWeight: '700' },
  borderLeft: { paddingLeft: 16, borderLeftWidth: 2, borderLeftColor: colors.border, marginLeft: 4 },
  content:    { fontSize: 14, color: colors.textMed, lineHeight: 20 },
});

const styles = StyleSheet.create({
  safeArea:          { flex: 1, backgroundColor: colors.bgMain },
  header:            { height: 48, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: colors.border },
  headerLeft:        { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerTitle:       { fontSize: 22, color: colors.primary, fontWeight: '700' },
  center:            { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll:            { flex: 1 },
  scrollContent:     { padding: 16, gap: 16, paddingBottom: 32 },
  searchBar:         { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.bgCard, borderRadius: 12, borderWidth: 1, borderColor: colors.border, height: 48, paddingHorizontal: 16, gap: 8 },
  searchInput:       { flex: 1, fontSize: 15, color: colors.textDark, paddingVertical: 0 },
  sectionTitle:      { fontSize: 26, color: colors.textDark, fontWeight: '600', lineHeight: 34 },
  sectionSubtitle:   { fontSize: 14, color: colors.textMed, lineHeight: 20, marginTop: -8 },
  diseaseGrid:       { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  diseaseCard:       { width: '47%', backgroundColor: colors.white, borderRadius: 12, borderWidth: 1, borderColor: '#e0e0e0', padding: 16, gap: 4 },
  diseaseCardActive: { borderWidth: 2, borderColor: colors.primary },
  diseaseIconBg:     { width: 40, height: 40, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  diseaseIconDot:    { width: 16, height: 16, borderRadius: 8 },
  diseaseCardTitle:  { fontSize: 15, color: colors.textDark, fontWeight: '700' },
  diseaseCardSubtitle: { fontSize: 11, color: colors.textMed, fontWeight: '500', lineHeight: 16 },
  detailCard:        { backgroundColor: colors.bgCard, borderRadius: 12, borderWidth: 1, borderColor: colors.border, padding: 17, gap: 20 },
  detailTitleRow:    { flexDirection: 'row', alignItems: 'center', gap: 12 },
  detailAccent:      { width: 6, height: 32, borderRadius: 9999 },
  detailTitle:       { fontSize: 26, color: colors.textDark, fontWeight: '600', lineHeight: 34 },
});
