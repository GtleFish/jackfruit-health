import { Platform } from 'react-native';

/**
 * URL backend API.
 * 
 * Để test, thay đổi USE_REAL_DEVICE:
 * - true: dùng IP LAN cho điện thoại thật
 * - false: dùng 10.0.2.2 cho Android emulator
 */
const USE_REAL_DEVICE = true; // Đổi thành true nếu test trên điện thoại thật

const getApiUrl = () => {
  if (__DEV__) {
    if (Platform.OS === 'android') {
      return USE_REAL_DEVICE 
        ? "http://192.168.1.4:8000"  // Điện thoại thật
        : "http://10.0.2.2:8000";    // Emulator
    }
    if (Platform.OS === 'ios') {
      return "http://localhost:8000";
    }
  }
  return "https://api.mit-health.com";
};

export const API_BASE_URL = getApiUrl();

// Log để debug
console.log('[API] Backend URL:', API_BASE_URL);
