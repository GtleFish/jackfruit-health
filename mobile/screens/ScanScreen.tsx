import React, { useRef, useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  SafeAreaView, StatusBar, ActivityIndicator, Alert,
} from 'react-native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import Svg, { Path } from 'react-native-svg';
import { BottomNavBar } from '../components/BottomNavBar';
import { colors } from '../theme/colors';
import { iconPaths } from '../theme/icons';
import { predictImage, PredictResult } from '../services/api';

type TabName = 'home' | 'scan' | 'history' | 'handbook';

interface ScanScreenProps {
  onTabPress: (tab: TabName) => void;
  onResult: (result: PredictResult, imageUri: string) => void;
}

export function ScanScreen({ onTabPress, onResult }: ScanScreenProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>('back');
  const [loading, setLoading] = useState(false);
  const cameraRef = useRef<CameraView>(null);

  // Chưa cấp quyền
  if (!permission) {
    return <View style={styles.safeArea} />;
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.permissionBox}>
          <Text style={styles.permissionText}>
            Ứng dụng cần quyền truy cập camera để quét bệnh mít.
          </Text>
          <TouchableOpacity style={styles.permissionBtn} onPress={requestPermission}>
            <Text style={styles.permissionBtnText}>Cấp quyền camera</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Chụp ảnh
  const handleCapture = async () => {
    if (!cameraRef.current || loading) return;
    setLoading(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        base64: false,
      });
      if (!photo) throw new Error('Không chụp được ảnh');
      const result = await predictImage(photo.uri);
      onResult(result, photo.uri);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Lỗi không xác định';
      Alert.alert('Lỗi', `Không thể phân tích ảnh:\n${msg}`);
    } finally {
      setLoading(false);
    }
  };

  // Chọn từ thư viện
  const handleGallery = async () => {
    if (loading) return;
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Quyền bị từ chối', 'Cần quyền truy cập thư viện ảnh.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (result.canceled || !result.assets[0]) return;

    setLoading(true);
    try {
      const asset = result.assets[0];
      const mime = asset.mimeType === 'image/png' ? 'image/png' : 'image/jpeg';
      const prediction = await predictImage(asset.uri, mime);
      onResult(prediction, asset.uri);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Lỗi không xác định';
      Alert.alert('Lỗi', `Không thể phân tích ảnh:\n${msg}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.bgMain} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity style={styles.headerBtn} onPress={() => onTabPress('home')}>
            <Svg width={16} height={16} viewBox="0 0 16 16" fill="none">
              <Path d={iconPaths.arrowLeft} fill={colors.textDark} />
            </Svg>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Quét bệnh</Text>
        </View>
        <TouchableOpacity style={styles.headerBtn} onPress={() => setFacing(f => f === 'back' ? 'front' : 'back')}>
          <Svg width={20} height={18} viewBox="0 0 20 18" fill="none">
            <Path d={iconPaths.rotateCamera} fill={colors.textDark} />
          </Svg>
        </TouchableOpacity>
      </View>

      {/* Camera */}
      <View style={styles.cameraContainer}>
        <CameraView ref={cameraRef} style={styles.camera} facing={facing}>
          {/* Corner brackets */}
          <View style={[styles.corner, styles.cornerTL]} />
          <View style={[styles.corner, styles.cornerTR]} />
          <View style={[styles.corner, styles.cornerBL]} />
          <View style={[styles.corner, styles.cornerBR]} />
          {/* Hint badge */}
          <View style={styles.hintBadge}>
            <Text style={styles.hintText}>
              {loading ? 'Đang phân tích...' : 'Đưa trái mít vào khung'}
            </Text>
          </View>
        </CameraView>
      </View>

      {/* Controls */}
      <View style={styles.bottomSection}>
        <View style={styles.controls}>
          {/* Gallery */}
          <View style={styles.controlItem}>
            <TouchableOpacity style={styles.controlBtn} onPress={handleGallery} disabled={loading}>
              <Svg width={20} height={16} viewBox="0 0 20 16" fill="none">
                <Path d={iconPaths.gallery} fill={colors.textMed} />
              </Svg>
            </TouchableOpacity>
            <Text style={styles.controlLabel}>Thư viện</Text>
          </View>

          {/* Capture */}
          <TouchableOpacity style={styles.captureBtn} onPress={handleCapture} disabled={loading} activeOpacity={0.85}>
            {loading ? (
              <ActivityIndicator color={colors.primaryMed} size="large" />
            ) : (
              <View style={styles.captureInner} />
            )}
          </TouchableOpacity>

          {/* Flip */}
          <View style={styles.controlItem}>
            <TouchableOpacity
              style={styles.controlBtn}
              onPress={() => setFacing(f => f === 'back' ? 'front' : 'back')}
              disabled={loading}
            >
              <Svg width={20} height={18} viewBox="0 0 20 18" fill="none">
                <Path d={iconPaths.rotateCamera} fill={colors.textMed} />
              </Svg>
            </TouchableOpacity>
            <Text style={styles.controlLabel}>Đảo camera</Text>
          </View>
        </View>

        {/* Tip */}
        <View style={styles.tipCard}>
          <Svg width={15} height={20} viewBox="0 0 15 20" fill="none">
            <Path d={iconPaths.tip} fill={colors.primary} />
          </Svg>
          <View style={styles.tipContent}>
            <Text style={styles.tipTitle}>Mẹo nhỏ</Text>
            <Text style={styles.tipBody}>
              Giữ camera ổn định, đảm bảo đủ ánh sáng để AI nhận diện chính xác nhất.
            </Text>
          </View>
        </View>
      </View>

      <BottomNavBar activeTab="scan" onTabPress={onTabPress} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea:        { flex: 1, backgroundColor: colors.bgMain },
  permissionBox:   { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 16 },
  permissionText:  { fontSize: 15, color: colors.textMed, textAlign: 'center', lineHeight: 22 },
  permissionBtn:   { backgroundColor: colors.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  permissionBtnText: { color: colors.white, fontSize: 15, fontWeight: '600' },
  header:          { height: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: colors.border },
  headerLeft:      { flexDirection: 'row', alignItems: 'center', gap: 16 },
  headerBtn:       { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 20 },
  headerTitle:     { fontSize: 22, color: colors.primary, fontWeight: '700' },
  cameraContainer: { height: 360, backgroundColor: colors.bgCamera, overflow: 'hidden' },
  camera:          { flex: 1, alignItems: 'center', justifyContent: 'center' },
  corner:          { position: 'absolute', width: 32, height: 32, borderColor: colors.white, borderWidth: 4 },
  cornerTL:        { top: 24, left: 24, borderRightWidth: 0, borderBottomWidth: 0, borderTopLeftRadius: 4 },
  cornerTR:        { top: 24, right: 24, borderLeftWidth: 0, borderBottomWidth: 0, borderTopRightRadius: 4 },
  cornerBL:        { bottom: 24, left: 24, borderRightWidth: 0, borderTopWidth: 0, borderBottomLeftRadius: 4 },
  cornerBR:        { bottom: 24, right: 24, borderLeftWidth: 0, borderTopWidth: 0, borderBottomRightRadius: 4 },
  hintBadge:       { position: 'absolute', bottom: 16, backgroundColor: 'rgba(26,28,25,0.6)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', borderRadius: 9999, paddingHorizontal: 25, paddingVertical: 9 },
  hintText:        { fontSize: 14, color: colors.white, fontWeight: '500', letterSpacing: 0.1 },
  bottomSection:   { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 32, paddingBottom: 16, gap: 32, paddingHorizontal: 16 },
  controls:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%', maxWidth: 340 },
  controlItem:     { alignItems: 'center', gap: 8 },
  controlBtn:      { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.bgGray, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  controlLabel:    { fontSize: 11, color: colors.textMed, fontWeight: '500', letterSpacing: 0.5 },
  captureBtn:      { width: 88, height: 88, borderRadius: 44, borderWidth: 6, borderColor: colors.primaryMed, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white },
  captureInner:    { width: 60, height: 60, borderRadius: 30, backgroundColor: colors.white, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 8, elevation: 4 },
  tipCard:         { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: colors.bgCard, borderRadius: 12, borderWidth: 1, borderColor: colors.border, padding: 17, gap: 16, width: '100%' },
  tipContent:      { flex: 1, gap: 4 },
  tipTitle:        { fontSize: 16, color: colors.textDark, fontWeight: '500' },
  tipBody:         { fontSize: 14, color: colors.textMed, lineHeight: 20 },
});
