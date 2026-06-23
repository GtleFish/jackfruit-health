# Mít Health — Hệ thống nhận diện bệnh hại mít

Hệ thống AI phát hiện bệnh hại trên cây mít, gồm 3 thành phần:

- **Backend API** — FastAPI + YOLOv11 (Python)
- **Mobile App** — React Native / Expo (Android)
- **Web Dashboard** — React + TanStack (thống kê, lịch sử, cẩm nang)

### Các bệnh nhận diện được

| Class | Tên hiển thị |
|---|---|
| Jackfruit | Mít khoẻ |
| Rhizopus Rot | Thối trái |
| red_rust | Gỉ sắt đỏ |
| than_thu | Thán thư (Anthracnose) |
| healthy_leaf | Lá khoẻ |

---

## Yêu cầu hệ thống

| Thành phần | Yêu cầu |
|---|---|
| Python | **3.11** (không dùng 3.12+) |
| Node.js | 18+ |
| GPU (tuỳ chọn) | NVIDIA — cài torch CUDA để inference nhanh hơn |
| Android | API 26+ (Android 8.0+) |

---

## Cài đặt

### 1. Clone dự án

```powershell
git clone <repo-url>
cd project-jackfruit
```

### 2. Backend

```powershell
cd backend

# Tạo venv với Python 3.11
D:\Python311\python.exe -m venv .venv

# Kích hoạt
.venv\Scripts\activate

# Cài dependencies
pip install -r requirements.txt

# Cài PyTorch CUDA (nếu có GPU NVIDIA)
pip install torch torchvision --index-url https://download.pytorch.org/whl/cu124

# Kiểm tra GPU
python -c "import torch; print('CUDA:', torch.cuda.is_available())"
```

**Cấu hình** `.env` trong thư mục `backend/`:

```env
ROBOFLOW_API_KEY=your_key_here
ROBOFLOW_WORKSPACE=deep-learning-utleo
ROBOFLOW_PROJECT=jackfuit
ROBOFLOW_VERSION=3
```

> Dự án dùng **local model** (`weights/best.pt`), không cần Roboflow API key để inference.

### 3. Mobile App

```powershell
cd mobile
npm install
```

Mở file `mobile/constants/api.ts`, đặt đúng mode:

```typescript
// Điện thoại thật (cùng WiFi với máy tính)
const USE_REAL_DEVICE = true;

// Android Emulator
const USE_REAL_DEVICE = false;
```

### 4. Web Dashboard

```powershell
cd web
npm install
```

Tạo file `web/.env`:

```env
VITE_API_URL=http://localhost:8000
```

---

## Chạy dự án

Mở **3 terminal riêng**:

**Terminal 1 — Backend**
```powershell
cd backend
.venv\Scripts\activate
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```
✅ API: http://localhost:8000  
✅ Swagger docs: http://localhost:8000/docs

**Terminal 2 — Web Dashboard**
```powershell
cd web
npm run dev
```
✅ Web: http://localhost:3000

**Terminal 3 — Mobile App**
```powershell
cd mobile

# Điện thoại thật hoặc Expo Go
npm start

# Hoặc Android emulator (cần Android Studio)
npm run android
```

---

## Cấu trúc thư mục

```
project-jackfruit/
├── backend/                 # FastAPI backend
│   ├── main.py              # App chính, 6 API endpoints
│   ├── roboflow_client.py   # YOLOv11 local inference
│   ├── database.py          # SQLite setup + cẩm nang
│   ├── requirements.txt
│   └── .env                 # API keys (không commit)
├── mobile/                  # React Native app
│   ├── screens/             # HomeScreen, ScanScreen, ResultScreen...
│   ├── services/api.ts      # Upload ảnh, gọi API
│   └── constants/api.ts     # URL config
├── web/                     # Web Dashboard
│   └── src/routes/          # Dashboard, History, Handbook
├── weights/                 # Model AI
│   └── best.pt              # YOLOv11n-seg trained model
└── README.md
```

---

## API Endpoints

| Method | Endpoint | Mô tả |
|---|---|---|
| POST | `/predict` | Upload ảnh → nhận kết quả AI |
| GET | `/history` | Lịch sử quét (hỗ trợ filter ngày) |
| GET | `/stats` | Thống kê tổng quan |
| GET | `/handbook` | Danh sách cẩm nang bệnh |
| GET | `/handbook/{slug}` | Chi tiết một bệnh |
| GET | `/health` | Health check |

### Ví dụ response `/predict`

```json
{
  "scan_id": 42,
  "top_label": "Thối trái (Rhizopus Rot)",
  "top_confidence": 92.5,
  "is_healthy": false,
  "predictions": [
    {
      "label": "Thối trái (Rhizopus Rot)",
      "label_raw": "Rhizopus Rot",
      "confidence": 92.5,
      "x": 320, "y": 240,
      "width": 150, "height": 120,
      "segments": [[x, y], ...]
    }
  ],
  "image_width": 1080,
  "image_height": 1440,
  "inference_ms": 24.3
}
```

---

## Kết nối Mobile ↔ Backend

**Điện thoại thật:**
1. Máy tính và điện thoại phải cùng WiFi
2. Kiểm tra IP máy tính: `ipconfig` → tìm IPv4 (vd: `192.168.1.4`)
3. Đặt `USE_REAL_DEVICE = true` trong `mobile/constants/api.ts`
4. Chạy `npm start` → scan QR bằng Expo Go

**Android Emulator:**
1. Mở Android Studio → Device Manager → Start AVD
2. Đặt `USE_REAL_DEVICE = false`
3. Chạy `npm run android`

**Kiểm tra backend từ điện thoại:**  
Mở trình duyệt điện thoại → `http://192.168.1.x:8000/health`  
Nếu thấy `{"status":"ok"}` → kết nối OK ✅

---

## Troubleshooting

**Backend không start:**
```powershell
# Kiểm tra port 8000 bị chiếm
netstat -ano | findstr :8000

# Kiểm tra Python version
.venv\Scripts\python.exe --version  # phải là 3.11.x
```

**Mobile không kết nối backend:**
- Đảm bảo backend chạy với `--host 0.0.0.0` (không phải localhost)
- Mở firewall port 8000:
```powershell
# Chạy PowerShell Administrator
New-NetFirewallRule -DisplayName "Backend 8000" -Direction Inbound -Protocol TCP -LocalPort 8000 -Action Allow
New-NetFirewallRule -DisplayName "Metro 8081" -Direction Inbound -Protocol TCP -LocalPort 8081 -Action Allow
```

**"Không phát hiện" dù có bệnh:**
- Thử đưa camera gần hơn, đủ ánh sáng
- Confidence threshold hiện tại: 0.35 (có thể hạ xuống 0.25 trong `roboflow_client.py`)

**Model không load (FileNotFoundError):**
- Đảm bảo file `weights/best.pt` tồn tại
- Kiểm tra đường dẫn trong `roboflow_client.py`

---

## AI Model

| | Chi tiết |
|---|---|
| Architecture | YOLOv11n-seg (nano segmentation) |
| Dataset | ~1.1k ảnh, 5 classes |
| Training | Google Colab T4 GPU, 80 epochs |
| mAP@0.5 | ~97% |
| Inference | ~20-50ms trên RTX 4060 |
| File | `weights/best.pt` (~18MB) |

---

## Công nghệ sử dụng

| Layer | Tech |
|---|---|
| AI | YOLOv11n-seg, Ultralytics, PyTorch |
| Backend | FastAPI, Uvicorn, SQLite, Python 3.11 |
| Mobile | React Native, Expo SDK 56, TypeScript |
| Web | React 19, TanStack Start, Recharts, Tailwind CSS |
| Dataset | Roboflow (annotation + export) |
| Training | Google Colab, Albumentations |
