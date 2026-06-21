import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, Loader2 } from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, BarChart, Bar,
} from "recharts";
import { PageHeader } from "../components/PageHeader";
import { api, type StatsResponse } from "../lib/api";

export const Route = createFileRoute("/xu-huong")({
  head: () => ({ meta: [{ title: "Xu hướng dịch bệnh — Quản lý Sâu bệnh Mít" }] }),
  component: Trends,
});

// Màu stroke cho từng label bệnh
const STROKE_COLORS = ["#D05538", "#854F0B", "#BA7517", "#2563EB", "#6B4CA8"];

function Trends() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["stats"],
    queryFn: api.stats,
    refetchInterval: 30_000,
  });

  if (isLoading) {
    return (
      <>
        <PageHeader title="Xu hướng dịch bệnh" subtitle="Đang tải dữ liệu..." />
        <div className="flex items-center justify-center h-64">
          <Loader2 className="size-8 animate-spin text-muted-foreground" />
        </div>
      </>
    );
  }

  if (isError || !data) {
    return (
      <>
        <PageHeader title="Xu hướng dịch bệnh" subtitle="Không thể tải dữ liệu" />
        <div className="p-8">
          <div className="rounded-lg border border-warn/30 bg-warn-soft p-4 text-sm text-warn">
            Không kết nối được backend. Hãy đảm bảo server đang chạy tại{" "}
            <code className="font-mono">http://localhost:8000</code>.
          </div>
        </div>
      </>
    );
  }

  return <TrendsContent data={data} />;
}

function TrendsContent({ data }: { data: StatsResponse }) {
  const dayNames = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

  // Weekly data cho line chart (khoẻ vs bệnh)
  const weeklyLine = data.weekly.map((w) => {
    let label = w.day;
    if (/^\d{4}-\d{2}-\d{2}$/.test(w.day)) {
      label = dayNames[new Date(w.day).getDay()];
    }
    return { day: label, khoẻ: w.healthy, bệnh: w.diseased };
  });

  // Disease breakdown bar chart
  const breakdown = data.disease_breakdown;
  const totalDisease = breakdown.reduce((s, d) => s + d.count, 0);

  // Cảnh báo nếu tỷ lệ bệnh > 40%
  const diseaseRate = data.total_scans > 0
    ? (data.disease_count / data.total_scans) * 100
    : 0;
  const showAlert = diseaseRate > 40;

  return (
    <>
      <PageHeader
        title="Xu hướng dịch bệnh"
        subtitle="Biến động sâu bệnh theo dữ liệu thực tế"
      />
      <div className="p-8 space-y-6">

        {/* Cảnh báo */}
        {showAlert && (
          <div className="rounded-lg border border-warn/30 bg-warn-soft p-4 flex items-start gap-3">
            <AlertTriangle className="size-5 text-warn shrink-0 mt-0.5" />
            <div className="text-sm">
              <div className="font-medium text-warn">Cảnh báo dịch bệnh</div>
              <div className="text-foreground/80">
                Tỷ lệ phát hiện bệnh hiện tại là{" "}
                <strong>{diseaseRate.toFixed(1)}%</strong> — vượt ngưỡng 40%. Cần kiểm tra vườn ngay.
              </div>
            </div>
          </div>
        )}

        {/* Line chart — khoẻ vs bệnh 7 ngày */}
        <div className="rounded-lg border bg-card p-5">
          <h2 className="text-sm font-semibold mb-1">Khoẻ / Bệnh — 7 ngày gần nhất</h2>
          <p className="text-xs text-muted-foreground mb-4">
            So sánh số lượt quét khoẻ mạnh và phát hiện bệnh từng ngày
          </p>
          {weeklyLine.length === 0 ? (
            <div className="h-72 flex items-center justify-center text-sm text-muted-foreground">
              Chưa có dữ liệu trong 7 ngày qua
            </div>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklyLine} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                  <Line type="monotone" dataKey="khoẻ" name="Khoẻ" stroke="#1D9E75" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                  <Line type="monotone" dataKey="bệnh" name="Bệnh" stroke="#D05538" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Bar chart — phân loại bệnh */}
        <div className="rounded-lg border bg-card p-5">
          <h2 className="text-sm font-semibold mb-1">Phân bổ loại bệnh</h2>
          <p className="text-xs text-muted-foreground mb-4">
            Tổng số ca phát hiện theo từng loại bệnh
          </p>
          {breakdown.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-sm text-muted-foreground">
              Chưa có ca bệnh nào được ghi nhận
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={breakdown}
                  layout="vertical"
                  margin={{ top: 4, right: 40, left: 8, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" />
                  <XAxis type="number" tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                  <YAxis
                    type="category"
                    dataKey="label"
                    tick={{ fontSize: 12, fill: "#6b7280" }}
                    axisLine={false}
                    tickLine={false}
                    width={160}
                  />
                  <Tooltip
                    contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 12 }}
                    formatter={(v: number) =>
                      totalDisease > 0
                        ? [`${v} ca (${((v / totalDisease) * 100).toFixed(1)}%)`, "Số ca"]
                        : [`${v} ca`, "Số ca"]
                    }
                  />
                  <Bar dataKey="count" name="Số ca" radius={[0, 3, 3, 0]}>
                    {breakdown.map((_, i) => (
                      <Cell key={i} fill={STROKE_COLORS[i % STROKE_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

// Cell import cần thiết cho Bar chart màu sắc
import { Cell } from "recharts";
