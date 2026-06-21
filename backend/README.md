# Mít Health — Backend API

FastAPI + Roboflow Hosted Inference + SQLite

## Cài đặt

```bash
cd backend

# Tạo virtual environment
python -m venv .venv

# Kích hoạt (Windows)
.venv\Scripts\activate

# Cài dependencies
pip install -r requirements.txt
```

## Chạy server

```bash
uvicorn main:app --reload --port 8000
```

Server chạy tại: http://localhost:8000  
Swagger UI: http://localhost:8000/docs

## Endpoints

| Method | Path | Mô tả |
|--------|------|-------|
| POST | `/predict` | Upload ảnh → nhận kết quả AI |
| GET | `/history` | Lịch sử quét (có filter ngày) |
| GET | `/stats` | Thống kê cho Web Dashboard |
| GET | `/handbook` | Danh sách cẩm nang |
| GET | `/handbook/{slug}` | Chi tiết một bệnh |
| GET | `/health` | Health check |

## Biến môi trường (file `.env`)

```env
ROBOFLOW_API_KEY=your_key
ROBOFLOW_WORKSPACE=deep-learning-utleo
ROBOFLOW_PROJECT=jackfuit
ROBOFLOW_VERSION=2
```

## Test nhanh

```bash
# Health check
curl http://localhost:8000/health

# Predict (thay path ảnh)
curl -X POST http://localhost:8000/predict \
  -F "file=@anh_mit.jpg"

# Lịch sử
curl "http://localhost:8000/history?limit=10"

# Thống kê
curl http://localhost:8000/stats
```
