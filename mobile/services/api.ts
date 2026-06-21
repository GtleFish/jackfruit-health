import { API_BASE_URL } from '../constants/api';
import * as FileSystem from 'expo-file-system/legacy';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type Prediction = {
  label: string;
  label_raw: string;
  confidence: number;
  x: number;
  y: number;
  width: number;
  height: number;
};

export type PredictResult = {
  scan_id: number;
  top_label: string;
  top_confidence: number;
  is_healthy: boolean;
  predictions: Prediction[];
  image_width: number;
  image_height: number;
};

export type HistoryItem = {
  id: number;
  scanned_at: string;
  label: string;
  confidence: number;
  is_healthy: number; // 0 | 1
};

export type HistoryResponse = {
  total: number;
  limit: number;
  offset: number;
  items: HistoryItem[];
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: { ...(options?.headers ?? {}) },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API lỗi ${res.status}: ${text}`);
  }
  return res.json() as Promise<T>;
}

// ---------------------------------------------------------------------------
// Endpoints
// ---------------------------------------------------------------------------

/**
 * Gửi ảnh lên backend, nhận kết quả AI.
 * @param imageUri  URI local (từ camera hoặc gallery)
 * @param mimeType  image/jpeg | image/png
 */
export async function predictImage(
  imageUri: string,
  mimeType: 'image/jpeg' | 'image/png' = 'image/jpeg',
): Promise<PredictResult> {
  console.log('[API] Uploading to:', `${API_BASE_URL}/predict`);
  console.log('[API] Image URI:', imageUri);

  try {
    const uploadResult = await FileSystem.uploadAsync(
      `${API_BASE_URL}/predict`,
      imageUri,
      {
        httpMethod: 'POST',
        uploadType: 1, // 1 = MULTIPART
        fieldName: 'file',
        mimeType: mimeType,
      }
    );

    console.log('[API] Upload status:', uploadResult.status);
    console.log('[API] Upload body:', uploadResult.body);

    if (uploadResult.status >= 200 && uploadResult.status < 300) {
      return JSON.parse(uploadResult.body);
    } else {
      throw new Error(`API lỗi ${uploadResult.status}: ${uploadResult.body}`);
    }
  } catch (error) {
    console.error('[API] Upload error:', error);
    throw error;
  }
}

/**
 * Lấy lịch sử quét.
 */
export async function getHistory(
  limit = 50,
  offset = 0,
): Promise<HistoryResponse> {
  return request<HistoryResponse>(
    `/history?limit=${limit}&offset=${offset}`,
  );
}
