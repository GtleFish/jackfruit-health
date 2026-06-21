"""
Local Inference — YOLOv11 chạy trực tiếp trên máy với RTX 4060.
Load model một lần khi khởi động, không cần internet, không rate limit.
"""

from __future__ import annotations

import io
import os
import time
from pathlib import Path

import numpy as np
from PIL import Image
from ultralytics import YOLO

# ---------------------------------------------------------------------------
# Load model một lần duy nhất khi khởi động
# ---------------------------------------------------------------------------

_BASE_DIR    = Path(__file__).parent.parent
_WEIGHTS_DIR = _BASE_DIR / "weights"

def _find_model() -> Path:
    for name in ("best.pt", "last.pt"):
        p = _WEIGHTS_DIR / name
        if p.exists():
            return p
    raise FileNotFoundError(
        f"Không tìm thấy model trong {_WEIGHTS_DIR}. "
        "Đặt best.pt vào thư mục weights/"
    )

_MODEL_PATH = _find_model()
_model: YOLO | None = None

def _get_model() -> YOLO:
    global _model
    if _model is None:
        print(f"[AI] Loading model: {_MODEL_PATH}")
        _model = YOLO(str(_MODEL_PATH))
        # Warm-up để request đầu không chậm
        dummy = np.zeros((640, 640, 3), dtype=np.uint8)
        _model.predict(dummy, verbose=False)
        print(f"[AI] Model ready — device: {_model.device}")
    return _model

# ---------------------------------------------------------------------------
# Label mapping
# ---------------------------------------------------------------------------

_LABEL_MAP: dict[str, str] = {
    # 5 classes hiện tại
    "jackfuit":     "Mít khoẻ",
    "rhizopus rot": "Thối trái (Rhizopus Rot)",
    "healthy_leaf": "Lá khoẻ",
    "red_rust":     "Gỉ sắt đỏ",
    "than_thu":     "Thán thư (Anthracnose)",
    # alias phòng trường hợp tên khác
    "healthy_tree": "Cây khoẻ",
    "spot_disease": "Thán thư (Anthracnose)",
    "anthracnose":  "Thán thư (Anthracnose)",
}

_HEALTHY_LABELS = {"jackfuit", "healthy_leaf", "healthy_tree"}

def _label_display(raw: str) -> str:
    return _LABEL_MAP.get(raw.lower(), raw)

def _is_healthy(raw: str) -> bool:
    return raw.lower() in _HEALTHY_LABELS

# ---------------------------------------------------------------------------
# Predict
# ---------------------------------------------------------------------------

async def predict_from_bytes(image_bytes: bytes) -> dict:
    model = _get_model()

    image  = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    img_w, img_h = image.size
    img_np = np.array(image)

    t0 = time.perf_counter()
    results = model.predict(
        source=img_np,
        imgsz=640,
        conf=0.35,   # hạ xuống để tăng recall — phát hiện được nhiều hơn
        iou=0.45,
        verbose=False,
    )
    inference_ms = (time.perf_counter() - t0) * 1000

    predictions = []
    result = results[0]

    if result.boxes is not None:
        for i in range(len(result.boxes)):
            raw_label  = result.names[int(result.boxes.cls[i].item())]
            confidence = round(result.boxes.conf[i].item() * 100, 1)
            xywh = result.boxes.xywh[i].tolist()

            pred: dict = {
                "label":      _label_display(raw_label),
                "label_raw":  raw_label,
                "confidence": confidence,
                "x":          round(xywh[0], 2),
                "y":          round(xywh[1], 2),
                "width":      round(xywh[2], 2),
                "height":     round(xywh[3], 2),
                "segments":   [],
            }

            # Polygon segments nếu là segmentation model
            if result.masks is not None:
                try:
                    mask_xy = result.masks.xy[i]
                    pred["segments"] = [
                        [round(float(pt[0]), 2), round(float(pt[1]), 2)]
                        for pt in mask_xy
                    ]
                except (IndexError, AttributeError):
                    pass

            predictions.append(pred)

    predictions.sort(key=lambda p: p["confidence"], reverse=True)

    if predictions:
        best           = predictions[0]
        top_label      = best["label"]
        top_confidence = best["confidence"]
        is_healthy     = _is_healthy(best["label_raw"])
    else:
        top_label      = "Không phát hiện"
        top_confidence = 0.0
        is_healthy     = True

    print(f"[AI] {top_label} ({top_confidence:.1f}%) — {inference_ms:.1f}ms")

    return {
        "predictions":    predictions,
        "top_label":      top_label,
        "top_confidence": top_confidence,
        "is_healthy":     is_healthy,
        "image_width":    img_w,
        "image_height":   img_h,
        "inference_ms":   round(inference_ms, 1),
    }
