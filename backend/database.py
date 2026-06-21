"""
SQLite database setup — lưu lịch sử quét và cẩm nang bệnh hại.
"""

import sqlite3
from contextlib import contextmanager
from pathlib import Path

DB_PATH = Path(__file__).parent / "jackfruit.db"


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    return conn


@contextmanager
def db():
    conn = get_connection()
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db() -> None:
    """Tạo bảng nếu chưa có."""
    with db() as conn:
        conn.executescript("""
            CREATE TABLE IF NOT EXISTS scan_history (
                id          INTEGER PRIMARY KEY AUTOINCREMENT,
                scanned_at  TEXT    NOT NULL DEFAULT (datetime('now','localtime')),
                label       TEXT    NOT NULL,
                confidence  REAL    NOT NULL,
                is_healthy  INTEGER NOT NULL DEFAULT 0,
                image_path  TEXT
            );

            CREATE TABLE IF NOT EXISTS handbook (
                id          INTEGER PRIMARY KEY AUTOINCREMENT,
                slug        TEXT    NOT NULL UNIQUE,
                title       TEXT    NOT NULL,
                subtitle    TEXT,
                cause       TEXT,
                symptoms    TEXT,
                treatment   TEXT
            );
        """)
        _seed_handbook(conn)


def _seed_handbook(conn: sqlite3.Connection) -> None:
    """Chèn dữ liệu cẩm nang mặc định nếu bảng rỗng."""
    existing = conn.execute("SELECT COUNT(*) FROM handbook").fetchone()[0]
    if existing > 0:
        # Xoá và seed lại để cập nhật nội dung mới
        conn.execute("DELETE FROM handbook")

    entries = [
        (
            "mit-khoe",
            "Mít khoẻ",
            "Trái mít đạt tiêu chuẩn, không có dấu hiệu bệnh hại.",
            "Trái được chăm sóc đúng kỹ thuật, đủ dinh dưỡng và ánh sáng.",
            "Vỏ trái căng đều, gai mít nở rộng, màu xanh vàng đặc trưng. "
            "Lá xanh bóng, thân cây khoẻ mạnh, không có đốm hay vết bệnh.",
            "Tiếp tục duy trì chế độ chăm sóc định kỳ:\n"
            "1. Tưới nước đều đặn, tránh để đất quá khô hoặc ngập úng.\n"
            "2. Bón phân NPK theo chu kỳ sinh trưởng.\n"
            "3. Kiểm tra vườn thường xuyên để phát hiện sớm dấu hiệu bệnh.\n"
            "4. Thu hoạch đúng thời điểm khi trái đủ độ chín.",
        ),
        (
            "thoi-trai",
            "Thối trái (Rhizopus Rot)",
            "Do nấm Rhizopus stolonifer gây ra, lây lan nhanh trong điều kiện ẩm.",
            "Nấm Rhizopus phát triển mạnh khi nhiệt độ cao (25-35°C), độ ẩm cao trên 85%, "
            "vườn rậm rạp và thông gió kém. Thường bùng phát sau mưa lớn hoặc tưới quá nhiều.",
            "• Xuất hiện đốm nâu mềm trên bề mặt trái, lan nhanh.\n"
            "• Trái thối nhũn, có mùi hôi khó chịu.\n"
            "• Vỏ trái biến màu nâu đen, xuất hiện lớp tơ nấm màu xám trắng.\n"
            "• Bệnh lây sang các trái lân cận qua tiếp xúc trực tiếp.",
            "1. Loại bỏ và tiêu hủy ngay trái bị bệnh (không vứt trong vườn).\n"
            "2. Tỉa cành, tạo tán thông thoáng để giảm độ ẩm.\n"
            "3. Phun thuốc trừ nấm gốc Đồng (Bordeaux 1%) hoặc Iprodione.\n"
            "4. Tránh gây vết thương cơ học lên trái khi chăm sóc.\n"
            "5. Bao trái bằng túi lưới để hạn chế lây lan từ trái sang trái.",
        ),
        (
            "gi-sat-do",
            "Gỉ sắt đỏ (Red Rust)",
            "Do tảo ký sinh Cephaleuros virescens gây ra.",
            "Tảo Cephaleuros phát triển trên bề mặt lá và thân cây trong điều kiện "
            "ẩm ướt, ánh sáng yếu và vườn rậm. Phổ biến vào mùa mưa.",
            "• Xuất hiện các đốm tròn màu đỏ gạch hoặc cam trên bề mặt lá.\n"
            "• Đốm có lớp bột mịn màu rỉ sắt, dễ lau sạch.\n"
            "• Lá bị nặng có thể vàng và rụng sớm.\n"
            "• Thân non có thể bị bao phủ lớp tảo màu đỏ cam.",
            "1. Tỉa cành tạo tán, tăng thông thoáng và ánh sáng vào vườn.\n"
            "2. Phun thuốc gốc Đồng (Copper Oxychloride 0.3%) vào đầu mùa mưa.\n"
            "3. Bón vôi vào đất xung quanh gốc để cải thiện pH và giảm độ ẩm.\n"
            "4. Không tưới lên lá vào buổi chiều tối.\n"
            "5. Thu gom và tiêu hủy lá bệnh rụng.",
        ),
        (
            "than-thu",
            "Thán thư (Anthracnose)",
            "Do nấm Colletotrichum gloeosporioides gây ra.",
            "Nấm Colletotrichum tấn công mạnh trong điều kiện ẩm ướt, nhiệt độ 25-30°C. "
            "Bào tử lây lan qua nước mưa, gió và côn trùng. Phổ biến nhất vào mùa mưa.",
            "• Đốm nâu tối hình tròn hoặc bất định trên lá, trái và cành non.\n"
            "• Vết bệnh có viền vàng xung quanh, tâm khô và nứt.\n"
            "• Trái bị nặng có thể rụng sớm hoặc thối từ cuống.\n"
            "• Lá non bị xoăn, biến dạng khi nhiễm bệnh sớm.",
            "1. Cắt tỉa và tiêu hủy các bộ phận bị bệnh nặng.\n"
            "2. Phun thuốc Mancozeb, Carbendazim hoặc Azoxystrobin theo chu kỳ 7-10 ngày.\n"
            "3. Phun phòng ngừa vào đầu mùa mưa và sau mỗi đợt mưa lớn.\n"
            "4. Tránh tưới nước lên tán lá, tưới gốc là tốt nhất.\n"
            "5. Bón phân cân đối, tránh bón quá nhiều đạm làm lá non dễ nhiễm bệnh.",
        ),
        (
            "la-khoe",
            "Lá khoẻ",
            "Lá mít phát triển bình thường, không có dấu hiệu bệnh.",
            "Lá được cung cấp đủ dinh dưỡng, ánh sáng và không bị sâu bệnh tấn công.",
            "• Lá xanh bóng, phiến lá phẳng và đều.\n"
            "• Không có đốm, vết cháy hay biến màu bất thường.\n"
            "• Gân lá rõ ràng, màu xanh nhạt hơn phiến lá.",
            "Duy trì sức khoẻ lá bằng cách:\n"
            "1. Bón phân đầy đủ, đặc biệt Magie và vi lượng.\n"
            "2. Kiểm tra pH đất định kỳ (6.0-6.5 là tối ưu cho mít).\n"
            "3. Phun phân bón lá bổ sung vi lượng mỗi 2-3 tuần.\n"
            "4. Kiểm soát sâu hại ăn lá như sâu xanh, nhện đỏ.",
        ),
    ]

    conn.executemany(
        "INSERT INTO handbook (slug, title, subtitle, cause, symptoms, treatment) VALUES (?,?,?,?,?,?)",
        entries,
    )
