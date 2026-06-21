"""
Mít Health — FastAPI Backend
Chạy: uvicorn main:app --reload --port 8000
"""

from __future__ import annotations

import os
from datetime import date, timedelta
from typing import Optional

from fastapi import FastAPI, File, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from database import init_db, db
from roboflow_client import predict_from_bytes

# ---------------------------------------------------------------------------
# App setup
# ---------------------------------------------------------------------------

app = FastAPI(
    title="Mít Health API",
    description="Backend AI nhận diện sâu bệnh và phân loại chất lượng trái mít.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # Giới hạn lại khi deploy production
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup() -> None:
    init_db()


# ---------------------------------------------------------------------------
# POST /predict  — nhận ảnh, gọi Roboflow, lưu lịch sử
# ---------------------------------------------------------------------------

@app.post("/predict", summary="Nhận diện sâu bệnh từ ảnh")
async def predict(file: UploadFile = File(...)):
    """
    Upload ảnh JPEG/PNG, nhận kết quả bounding box và nhãn phân loại.

    Response:
    ```json
    {
      "scan_id": 42,
      "top_label": "Thối trái",
      "top_confidence": 91.5,
      "is_healthy": false,
      "predictions": [
        {"label": "Thối trái", "confidence": 91.5,
         "x": 320, "y": 240, "width": 150, "height": 120}
      ],
      "image_width": 640,
      "image_height": 480
    }
    ```
    """
    if file.content_type not in ("image/jpeg", "image/png", "image/webp"):
        raise HTTPException(status_code=400, detail="Chỉ hỗ trợ ảnh JPEG, PNG hoặc WebP.")

    image_bytes = await file.read()
    if len(image_bytes) > 10 * 1024 * 1024:  # 10 MB
        raise HTTPException(status_code=400, detail="Ảnh quá lớn (tối đa 10 MB).")

    result = await predict_from_bytes(image_bytes)

    # Lưu vào SQLite
    with db() as conn:
        cur = conn.execute(
            """
            INSERT INTO scan_history (label, confidence, is_healthy)
            VALUES (?, ?, ?)
            """,
            (
                result["top_label"],
                result["top_confidence"],
                1 if result["is_healthy"] else 0,
            ),
        )
        scan_id = cur.lastrowid

    return {
        "scan_id": scan_id,
        **result,
    }


# ---------------------------------------------------------------------------
# GET /history  — lịch sử quét
# ---------------------------------------------------------------------------

@app.get("/history", summary="Lịch sử quét")
def get_history(
    limit:  int            = Query(50,  ge=1, le=200),
    offset: int            = Query(0,   ge=0),
    from_date: Optional[str] = Query(None, description="YYYY-MM-DD"),
    to_date:   Optional[str] = Query(None, description="YYYY-MM-DD"),
):
    """
    Trả danh sách lịch sử quét, mới nhất trước.
    Hỗ trợ lọc theo khoảng ngày.
    """
    conditions = []
    params: list = []

    if from_date:
        conditions.append("date(scanned_at) >= ?")
        params.append(from_date)
    if to_date:
        conditions.append("date(scanned_at) <= ?")
        params.append(to_date)

    where = ("WHERE " + " AND ".join(conditions)) if conditions else ""

    with db() as conn:
        total = conn.execute(
            f"SELECT COUNT(*) FROM scan_history {where}", params
        ).fetchone()[0]

        rows = conn.execute(
            f"""
            SELECT id, scanned_at, label, confidence, is_healthy
            FROM scan_history
            {where}
            ORDER BY id DESC
            LIMIT ? OFFSET ?
            """,
            params + [limit, offset],
        ).fetchall()

    return {
        "total": total,
        "limit": limit,
        "offset": offset,
        "items": [dict(r) for r in rows],
    }


# ---------------------------------------------------------------------------
# GET /stats  — thống kê cho Web Dashboard
# ---------------------------------------------------------------------------

@app.get("/stats", summary="Thống kê tổng quan")
def get_stats():
    """
    Trả dữ liệu thống kê dùng cho Web Dashboard.

    Response:
    ```json
    {
      "total_scans": 1284,
      "healthy_count": 873,
      "disease_count": 411,
      "today_count": 24,
      "healthy_rate": 68.0,
      "weekly": [...],
      "disease_breakdown": [...]
    }
    ```
    """
    today = date.today().isoformat()
    week_start = (date.today() - timedelta(days=6)).isoformat()

    with db() as conn:
        total   = conn.execute("SELECT COUNT(*) FROM scan_history").fetchone()[0]
        healthy = conn.execute("SELECT COUNT(*) FROM scan_history WHERE is_healthy=1").fetchone()[0]
        disease = total - healthy
        today_n = conn.execute(
            "SELECT COUNT(*) FROM scan_history WHERE date(scanned_at)=?", (today,)
        ).fetchone()[0]

        # Thống kê 7 ngày gần nhất
        weekly_rows = conn.execute(
            """
            SELECT date(scanned_at) AS day,
                   SUM(is_healthy)            AS healthy,
                   SUM(1 - is_healthy)        AS diseased
            FROM scan_history
            WHERE date(scanned_at) >= ?
            GROUP BY day
            ORDER BY day
            """,
            (week_start,),
        ).fetchall()

        # Phân tích theo loại bệnh (chỉ tính bản ghi bệnh)
        disease_rows = conn.execute(
            """
            SELECT label, COUNT(*) AS cnt
            FROM scan_history
            WHERE is_healthy=0
            GROUP BY label
            ORDER BY cnt DESC
            LIMIT 10
            """,
        ).fetchall()

    healthy_rate = round(healthy / total * 100, 1) if total > 0 else 0.0

    return {
        "total_scans":    total,
        "healthy_count":  healthy,
        "disease_count":  disease,
        "today_count":    today_n,
        "healthy_rate":   healthy_rate,
        "weekly": [
            {"day": r["day"], "healthy": r["healthy"], "diseased": r["diseased"]}
            for r in weekly_rows
        ],
        "disease_breakdown": [
            {"label": r["label"], "count": r["cnt"]}
            for r in disease_rows
        ],
    }


# ---------------------------------------------------------------------------
# GET /handbook  — cẩm nang bệnh hại
# ---------------------------------------------------------------------------

@app.get("/handbook", summary="Danh sách cẩm nang bệnh hại")
def get_handbook():
    with db() as conn:
        rows = conn.execute(
            "SELECT id, slug, title, subtitle FROM handbook ORDER BY id"
        ).fetchall()
    return [dict(r) for r in rows]


@app.get("/handbook/{slug}", summary="Chi tiết một bệnh")
def get_handbook_detail(slug: str):
    with db() as conn:
        row = conn.execute(
            "SELECT * FROM handbook WHERE slug=?", (slug,)
        ).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Không tìm thấy.")
    return dict(row)


# ---------------------------------------------------------------------------
# Health check
# ---------------------------------------------------------------------------

@app.get("/health")
def health():
    return {"status": "ok"}
