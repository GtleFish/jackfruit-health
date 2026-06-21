import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, Image,
  StyleSheet, SafeAreaView, StatusBar, useWindowDimensions,
} from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { BottomNavBar } from '../components/BottomNavBar';
import { colors } from '../theme/colors';
import { iconPaths } from '../theme/icons';
import { PredictResult } from '../services/api';

type TabName = 'home' | 'scan' | 'history' | 'handbook';

interface ResultScreenProps {
  result: PredictResult;
  imageUri: string;
  onTabPress: (tab: TabName) => void;
  onScanAgain: () => void;
}

// Thông tin bệnh tương ứng với label
const DISEASE_INFO: Record<string, { severity: string; spread: string; urgent: string; color: string; steps: string[] }> = {
  'Thối trái (Rhizopus Rot)': {
    severity: 'Nghiêm trọng', spread: 'Cao', urgent: 'Có',
    color: colors.error,
    steps: [
      'Cắt bỏ và tiêu hủy các trái bị bệnh ngay để ngăn bào tử nấm phát tán.',
      'Tỉa bớt cành lá giúp vườn thông thoáng, giảm độ ẩm.',
      'Phun thuốc trừ nấm chứa gốc Đồng (Copper) theo hướng dẫn.',
    ],
  },
  'Mít non': {
    severity: 'Bình thường', spread: 'Không', urgent: 'Không',
    color: '#BA7517',
    steps: [
      'Để trái tiếp tục phát triển tự nhiên trên cây.',
      'Bón phân kali giúp trái lớn nhanh và đều.',
      'Tưới nước đều đặn, tránh để đất quá khô hoặc ngập úng.',
    ],
  },
  'Mít khoẻ': {
    severity: 'Khoẻ mạnh', spread: 'Không', urgent: 'Không',
    color: colors.primary,
    steps: [
      'Tiếp tục duy trì chế độ chăm sóc hiện tại.',
      'Theo dõi định kỳ để phát hiện sớm dấu hiệu bệnh.',
      'Thu hoạch khi trái đạt đủ độ chín.',
    ],
  },
};

const DEFAULT_INFO = {
  severity: '—', spread: '—', urgent: '—',
  color: colors.textMed,
  steps: ['Tham khảo cẩm nang để biết thêm thông tin.'],
};

export function ResultScreen({ result, imageUri, onTabPress, onScanAgain }: ResultScreenProps) {
  const [expanded, setExpanded] = useState(true);
  const { width: screenWidth } = useWindowDimensions();
  const imageDisplayWidth = screenWidth - 32; // padding 16 mỗi bên
  const imageDisplayHeight = 220;

  const info = DISEASE_INFO[result.top_label] ?? DEFAULT_INFO;
  const isDisease = !result.is_healthy;

  // Scale bounding box từ kích thước model (224x224) sang kích thước hiển thị
  const scaleX = imageDisplayWidth / (result.image_width || 224);
  const scaleY = imageDisplayHeight / (result.image_height || 224);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.bgMain} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity style={styles.headerBtn} onPress={onScanAgain}>
            <Svg width={16} height={16} viewBox="0 0 16 16" fill="none">
              <Path d={iconPaths.arrowLeft} fill={colors.primary} />
            </Svg>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Kết quả</Text>
        </View>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Ảnh + bounding box */}
        <View style={[styles.imageViewport, { width: imageDisplayWidth, height: imageDisplayHeight }]}>
          <Image source={{ uri: imageUri }} style={styles.resultImage} resizeMode="cover" />
          {/* Vẽ bounding boxes */}
          <Svg style={StyleSheet.absoluteFill} width={imageDisplayWidth} height={imageDisplayHeight}>
            {result.predictions.map((pred, i) => {
              const x = (pred.x - pred.width / 2) * scaleX;
              const y = (pred.y - pred.height / 2) * scaleY;
              const w = pred.width * scaleX;
              const h = pred.height * scaleY;
              const boxColor = result.is_healthy ? colors.primary : colors.error;
              return (
                <React.Fragment key={i}>
                  <Rect x={x} y={y} width={w} height={h} stroke={boxColor} strokeWidth={2} fill="transparent" rx={3} />
                </React.Fragment>
              );
            })}
          </Svg>
          {/* Label overlay */}
          {result.predictions.length > 0 && (
            <View style={[styles.bboxLabel, { backgroundColor: result.is_healthy ? colors.primary : colors.error }]}>
              <Text style={styles.bboxLabelText}>{result.top_label}</Text>
              <View style={styles.bboxConfidence}>
                <Text style={styles.bboxConfidenceText}>{result.top_confidence.toFixed(0)}%</Text>
              </View>
            </View>
          )}
          {result.predictions.length === 0 && (
            <View style={styles.noDetectionBadge}>
              <Text style={styles.noDetectionText}>Không phát hiện đối tượng</Text>
            </View>
          )}
        </View>

        {/* Summary card */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryTop}>
            <View style={[styles.statusBadge, { backgroundColor: isDisease ? '#ffdad6' : colors.mint }]}>
              <Text style={[styles.statusBadgeText, { color: isDisease ? '#93000a' : colors.primaryActive }]}>
                {isDisease ? 'PHÁT HIỆN BỆNH' : 'KHOẺ MẠNH'}
              </Text>
            </View>
            <Text style={styles.diseaseName}>{result.top_label}</Text>
          </View>

          {/* Confidence bar */}
          <View style={styles.confidenceSection}>
            <View style={styles.confidenceRow}>
              <Text style={styles.confidenceLabel}>Độ tin cậy</Text>
              <Text style={[styles.confidenceValue, { color: info.color }]}>
                {result.top_confidence.toFixed(1)}%
              </Text>
            </View>
            <View style={styles.confidenceBarBg}>
              <View style={[styles.confidenceBarFill, { width: `${result.top_confidence}%` as any, backgroundColor: info.color }]} />
            </View>
          </View>

          {/* Info grid */}
          <View style={styles.infoGrid}>
            <View style={styles.infoCell}>
              <Text style={styles.infoCellLabel}>MỨC ĐỘ</Text>
              <Text style={[styles.infoCellValue, { color: info.color }]}>{info.severity}</Text>
            </View>
            <View style={styles.infoCell}>
              <Text style={styles.infoCellLabel}>LÂY LAN</Text>
              <Text style={[styles.infoCellValue, { color: info.color }]}>{info.spread}</Text>
            </View>
            <View style={styles.infoCell}>
              <Text style={styles.infoCellLabel}>XỬ LÝ NGAY</Text>
              <Text style={[styles.infoCellValue, { color: info.color }]}>{info.urgent}</Text>
            </View>
          </View>
        </View>

        {/* Khuyến nghị */}
        <View style={styles.recommendCard}>
          <TouchableOpacity style={styles.recommendHeader} onPress={() => setExpanded(!expanded)} activeOpacity={0.7}>
            <Text style={styles.recommendTitle}>Khuyến nghị xử lý</Text>
            <Svg width={12} height={7.4} viewBox="0 0 12 7.4" fill="none">
              <Path d={expanded ? 'M6 0L12 6L10.6 7.4L6 2.8L1.4 7.4L0 6L6 0Z' : 'M6 7.4L0 1.4L1.4 0L6 4.6L10.6 0L12 1.4L6 7.4Z'} fill={colors.textMed} />
            </Svg>
          </TouchableOpacity>
          {expanded && (
            <View style={styles.recommendContent}>
              {info.steps.map((step, idx) => (
                <View key={idx} style={styles.stepRow}>
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>{idx + 1}</Text>
                  </View>
                  <Text style={styles.stepText}>{step}</Text>
                </View>
              ))}
              <TouchableOpacity style={styles.handbookLink} onPress={() => onTabPress('handbook')}>
                <Text style={styles.handbookLinkText}>Xem chi tiết trong cẩm nang</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Buttons */}
        <View style={styles.actionBtns}>
          <TouchableOpacity style={styles.scanAgainBtn} onPress={onScanAgain} activeOpacity={0.85}>
            <Text style={styles.scanAgainBtnText}>Quét lại</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.handbookBtn} onPress={() => onTabPress('handbook')} activeOpacity={0.85}>
            <Text style={styles.handbookBtnText}>Xem cẩm nang</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <BottomNavBar activeTab="scan" onTabPress={onTabPress} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea:          { flex: 1, backgroundColor: colors.bgMain },
  header:            { height: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: colors.border },
  headerLeft:        { flexDirection: 'row', alignItems: 'center', gap: 16 },
  headerBtn:         { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 20 },
  headerTitle:       { fontSize: 16, color: colors.primary, fontWeight: '700' },
  scroll:            { flex: 1 },
  scrollContent:     { padding: 16, gap: 16, paddingBottom: 24 },
  imageViewport:     { borderRadius: 12, overflow: 'hidden', backgroundColor: colors.bgGray, position: 'relative' },
  resultImage:       { width: '100%', height: '100%' },
  bboxLabel:         { position: 'absolute', top: 8, left: 8, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4, gap: 6 },
  bboxLabelText:     { fontSize: 11, color: colors.white, fontWeight: '700', letterSpacing: 0.5 },
  bboxConfidence:    { backgroundColor: 'rgba(255,255,255,0.25)', paddingHorizontal: 5, borderRadius: 9999 },
  bboxConfidenceText:{ fontSize: 11, color: colors.white, fontWeight: '700' },
  noDetectionBadge:  { position: 'absolute', bottom: 12, alignSelf: 'center', backgroundColor: 'rgba(26,28,25,0.6)', paddingHorizontal: 16, paddingVertical: 6, borderRadius: 9999 },
  noDetectionText:   { fontSize: 13, color: colors.white, fontWeight: '500' },
  summaryCard:       { backgroundColor: colors.bgMain, borderRadius: 12, borderWidth: 1, borderColor: colors.border, padding: 17, gap: 16 },
  summaryTop:        { gap: 6 },
  statusBadge:       { flexDirection: 'row', alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 9999 },
  statusBadgeText:   { fontSize: 11, fontWeight: '700', letterSpacing: 0.55 },
  diseaseName:       { fontSize: 26, color: colors.textDark, fontWeight: '700', lineHeight: 34 },
  confidenceSection: { gap: 8 },
  confidenceRow:     { flexDirection: 'row', justifyContent: 'space-between' },
  confidenceLabel:   { fontSize: 14, color: colors.textMed },
  confidenceValue:   { fontSize: 14, fontWeight: '700' },
  confidenceBarBg:   { height: 6, backgroundColor: colors.bgGray, borderRadius: 9999, overflow: 'hidden' },
  confidenceBarFill: { height: '100%', borderRadius: 9999 },
  infoGrid:          { flexDirection: 'row', gap: 8 },
  infoCell:          { flex: 1, backgroundColor: colors.bgCard, borderRadius: 8, borderWidth: 1, borderColor: 'rgba(190,201,195,0.3)', alignItems: 'center', paddingVertical: 9, gap: 4 },
  infoCellLabel:     { fontSize: 10, color: colors.textMed, fontWeight: '600', letterSpacing: 0.5, textAlign: 'center' },
  infoCellValue:     { fontSize: 13, fontWeight: '700', textAlign: 'center' },
  recommendCard:     { backgroundColor: colors.bgMain, borderRadius: 12, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  recommendHeader:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  recommendTitle:    { fontSize: 16, color: colors.primary, fontWeight: '700' },
  recommendContent:  { paddingHorizontal: 16, paddingBottom: 16, gap: 14 },
  stepRow:           { flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  stepNumber:        { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.primaryMed, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  stepNumberText:    { fontSize: 13, color: colors.white, fontWeight: '700' },
  stepText:          { flex: 1, fontSize: 14, color: colors.textDark, lineHeight: 20 },
  handbookLink:      { flexDirection: 'row', alignItems: 'center', gap: 4, paddingTop: 4 },
  handbookLinkText:  { fontSize: 14, color: colors.primary, fontWeight: '700' },
  actionBtns:        { flexDirection: 'row', gap: 12, paddingTop: 4 },
  scanAgainBtn:      { flex: 1, height: 48, borderRadius: 12, borderWidth: 1, borderColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  scanAgainBtnText:  { fontSize: 14, color: colors.primary, fontWeight: '700' },
  handbookBtn:       { flex: 1, height: 48, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  handbookBtnText:   { fontSize: 14, color: colors.white, fontWeight: '700' },
});
