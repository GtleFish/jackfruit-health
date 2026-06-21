import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors } from '../theme/colors';
import { iconPaths } from '../theme/icons';

type TabName = 'home' | 'scan' | 'history' | 'handbook';

interface BottomNavBarProps {
  activeTab: TabName;
  onTabPress: (tab: TabName) => void;
}

interface TabItem {
  name: TabName;
  label: string;
  iconPath: string;
  viewBox: string;
  width: number;
  height: number;
}

const tabs: TabItem[] = [
  { name: 'home',     label: 'Trang chủ', iconPath: 'M8 0.5L0.5 7V17.5H6V12H10V17.5H15.5V7L8 0.5Z', viewBox: '0 0 16 18', width: 16, height: 18 },
  { name: 'scan',     label: 'Quét',      iconPath: 'M1 1h4V0H0v5h1V1zm13-1v1h4v4h1V0h-5zM1 13H0v5h5v-1H1v-4zm13 4v1h5v-5h-1v4h-4zM10 4a6 6 0 1 0 0 12A6 6 0 0 0 10 4zm0 10a4 4 0 1 1 0-8 4 4 0 0 1 0 8z', viewBox: '0 0 20 18', width: 20, height: 18 },
  { name: 'history',  label: 'Lịch sử',  iconPath: 'M9 0a9 9 0 1 0 0 18A9 9 0 0 0 9 0zm.5 9.7V4.5H8v5.8l3.9 2.4.8-1.3-3.2-1.7z', viewBox: '0 0 18 18', width: 18, height: 18 },
  { name: 'handbook', label: 'Cẩm nang', iconPath: iconPaths.handbook, viewBox: '0 0 22 16', width: 22, height: 16 },
];

export function BottomNavBar({ activeTab, onTabPress }: BottomNavBarProps) {
  return (
    <View style={styles.container}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.name;
        return (
          <TouchableOpacity
            key={tab.name}
            style={[styles.tab, isActive && styles.tabActive]}
            onPress={() => onTabPress(tab.name)}
            activeOpacity={0.7}
          >
            <Svg width={tab.width} height={tab.height} viewBox={tab.viewBox} fill="none">
              <Path d={tab.iconPath} fill={isActive ? colors.primaryActive : colors.textMed} />
            </Svg>
            <Text style={[styles.label, isActive && styles.labelActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bgMuted,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 9999,
    gap: 2,
  },
  tabActive: {
    backgroundColor: colors.mint,
  },
  label: {
    fontSize: 11,
    letterSpacing: 0.5,
    fontWeight: '500',
    color: colors.textMed,
    marginTop: 2,
  },
  labelActive: {
    color: colors.primaryActive,
  },
});
