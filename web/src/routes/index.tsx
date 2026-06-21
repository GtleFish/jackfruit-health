import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Camera, CheckCircle, AlertTriangle, Clock, Loader2 } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts";
import { PageHeader } from "../components/PageHeader";
import { api, type StatsResponse } from "../lib/api";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Tổng quan — Quản lý Sâu bệnh Mít" },
      { name: "description", content: "Tổng quan thống kê quét và phát hiện sâu bệnh trên cây mít." },
    ],
  }),
  component: Overview,
});

// Màu sắc cho pie chart — tự sinh từ label nếu có thêm class mới
const DISEASE_COLORS: Record<string, string> = {
  "Thối trái (Rhizopus Rot)": "#D05538",
  "Mít non":                  "#1D9E75", // khoẻ — xanh lá
  "Mít khoẻ":                 "#0F6E56",
};
const FALLBACK_COLORS = ["#854F0B", "#6B4CA8", "#2563EB", "#0891B2"];

function colorFor(label: string, idx: number): string {
  return DISEASE_COLORS[label] ?? FALLBACK_COLORS[idx % FALLBACK_COLORS.length];
}

// ---------------------------------------------------------------------------
// Metric card
// ---------------------------------------------------------------------------

type Tone = "info" | "success" | "warn" | "brand";
const toneClass: Record<Tone, { bg: string; text: string }> = {
  info:    { bg: "bg-info-soft",    text: "text-info" },
  success: { bg: "bg-success-soft", text: "text-success" },
  warn:    { bg: "bg-warn-soft",    text: "text-warn" },
  brand:   { bg: "bg-brand-soft",   text: "text-brand" },
};

function MetricCard({ label, value, icon: Icon, tone }: {
  label: string; value: string; icon: React.ElementType; tone: Tone;
}) {
  const c = toneClass[tone];
  return (
    <div className="rounded-lg border bg-card p-5">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{label}</div>
          <div className="text-2xl font-semibold mt-2 text-foreground">{value}</div>
        </div>
        <div className={`size-10 rounded-md flex items-center justify-center ${c.bg} ${c.text}`}>
          <Icon className="size-5" />
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

function Overview() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["stats"],
    queryFn: api.stats,
    refetchInterval: 30_000, // tự refresh mỗi 30 giây
  });

  if (isLoading) {
    return (
      <>
        <PageHeader title="Tổng quan" subtitle="Đang tải dữ liệu..." />
        <div className="flex items-center justify-center h-64">
          <Loader2 className="size-8 animate-spin text-muted-foreground" />
        </div>
      </>
    );
  }

  if (isError || !data) {
    return (
      <>
        <PageHeader title="Tổng quan" subtitle="Không thể tải dữ liệu" />
        <div className="p-8">
          <div className="rounded-lg border border-warn/30 bg-warn-soft p-4 text-sm text-warn">
            Không kết nối được backend. Hãy đảm bảo server đang chạy tại{" "}
            <code className="font-mono">http://localhost:8000</code>.
          </div>
        </div>
      </>
    );
  }

  return <OverviewContent data={data} />;
}

function OverviewContent({ data }: { data: StatsResponse }) {
  // Chuẩn hoá dữ liệu weekly — thêm nhãn ngày dạng T2/T3/... nếu API trả YYYY-MM-DD
  const weeklyFormatted = data.weekly.map((w) => {
    const dayNames = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
    let label = w.day;
    if (/^\d{4}-\d{2}-\d{2}$/.test(w.day)) {
      label = dayNames[new Date(w.day).getDay()];
    }
    return { day: label, healthy: w.healthy, diseased: w.diseased };
  });

  // Pie data từ disease_breakdown
  const pieData = data.disease_breakdown.map((d, i) => ({
    name:  d.label,
    value: d.count,
    color: colorFor(d.label, i),
  }));

  const totalDisease = pieData.reduce((s, d) => s + d.value, 0);

  return (
    <>
      <PageHeader title="Tổng quan" subtitle="Thống kê quét và phát hiện sâu bệnh" />
      <div className="p-8 space-y-6">

        {/* Metric cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            label="Tổng lượt quét"
            value={data.total_scans.toLocaleString("vi-VN")}
            icon={Camera}
            tone="info"
          />
          <MetricCard
            label="Trái khoẻ"
            value={`${data.healthy_rate}%`}
            icon={CheckCircle}
            tone="success"
          />
          <MetricCard
            label="Phát hiện bệnh"
            value={`${(100 - data.healthy_rate).toFixed(1)}%`}
            icon={AlertTriangle}
            tone="warn"
          />
          <MetricCard
            label="Quét hôm nay"
            value={String(data.today_count)}
            icon={Clock}
            tone="brand"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Bar chart — 7 ngày gần nhất */}
          <div className="lg:col-span-3 rounded-lg border bg-card p-5">
            <h2 className="text-sm font-semibold mb-1">Thống kê theo tuần</h2>
            <p className="text-xs text-muted-foreground mb-4">
              Số lượt quét trái khoẻ và phát hiện bệnh 7 ngày gần nhất
            </p>
            {weeklyFormatted.length === 0 ? (
              <div className="h-72 flex items-center justify-center text-sm text-muted-foreground">
                Chưa có dữ liệu trong 7 ngày qua
              </div>
            ) : (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyFormatted} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                    <Tooltip cursor={{ fill: "rgba(0,0,0,0.03)" }} contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 12 }} />
                    <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                    <Bar dataKey="healthy"  name="Khoẻ" fill="#1D9E75" radius={[3,3,0,0]} />
                    <Bar dataKey="diseased" name="Bệnh" fill="#D05538" radius={[3,3,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Pie chart — phân loại bệnh */}
          <div className="lg:col-span-2 rounded-lg border bg-card p-5">
            <h2 className="text-sm font-semibold mb-1">Phân loại bệnh</h2>
            <p className="text-xs text-muted-foreground mb-4">Tỷ lệ các loại bệnh phát hiện</p>
            {pieData.length === 0 ? (
              <div className="h-56 flex items-center justify-center text-sm text-muted-foreground">
                Chưa có ca bệnh nào
              </div>
            ) : (
              <>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>
                        {pieData.map((e) => <Cell key={e.name} fill={e.color} />)}
                      </Pie>
                      <Tooltip
                        contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 12 }}
                        formatter={(v: number) =>
                          totalDisease > 0
                            ? `${v} ca (${((v / totalDisease) * 100).toFixed(1)}%)`
                            : `${v} ca`
                        }
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <ul className="mt-2 space-y-2">
                  {pieData.map((d) => (
                    <li key={d.name} className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2">
                        <span className="size-2.5 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
                        <span className="text-foreground">{d.name}</span>
                      </span>
                      <span className="text-muted-foreground tabular-nums">
                        {totalDisease > 0 ? `${((d.value / totalDisease) * 100).toFixed(1)}%` : "—"}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
