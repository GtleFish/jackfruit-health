import { createFileRoute } from "@tanstack/react-router";
import { Camera, CheckCircle, AlertTriangle, Clock } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts";
import { PageHeader } from "../components/PageHeader";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Tổng quan — Quản lý Sâu bệnh Mít" },
      { name: "description", content: "Tổng quan thống kê quét và phát hiện sâu bệnh trên cây mít." },
    ],
  }),
  component: Overview,
});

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

const weekly = [
  { day: "T2", healthy: 42, diseased: 12 },
  { day: "T3", healthy: 38, diseased: 18 },
  { day: "T4", healthy: 51, diseased: 9 },
  { day: "T5", healthy: 44, diseased: 21 },
  { day: "T6", healthy: 60, diseased: 8 },
  { day: "T7", healthy: 35, diseased: 14 },
  { day: "CN", healthy: 28, diseased: 6 },
];

const pieData = [
  { name: "Thối trái", value: 38, color: "#D05538" },
  { name: "Sâu đục", value: 29, color: "#854F0B" },
  { name: "Trái non", value: 20, color: "#BA7517" },
  { name: "Trái chín", value: 13, color: "#0F6E56" },
];

function Overview() {
  return (
    <>
      <PageHeader title="Tổng quan" subtitle="Thống kê quét và phát hiện sâu bệnh" />
      <div className="p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard label="Tổng lượt quét" value="1,284" icon={Camera} tone="info" />
          <MetricCard label="Trái khoẻ" value="68%" icon={CheckCircle} tone="success" />
          <MetricCard label="Phát hiện bệnh" value="32%" icon={AlertTriangle} tone="warn" />
          <MetricCard label="Quét hôm nay" value="24" icon={Clock} tone="brand" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 rounded-lg border bg-card p-5">
            <h2 className="text-sm font-semibold mb-1">Thống kê theo tuần</h2>
            <p className="text-xs text-muted-foreground mb-4">Số lượt quét trái khoẻ và phát hiện bệnh theo ngày</p>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weekly} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: "rgba(0,0,0,0.03)" }} contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                  <Bar dataKey="healthy" name="Khoẻ" fill="#1D9E75" radius={[3,3,0,0]} />
                  <Bar dataKey="diseased" name="Bệnh" fill="#D05538" radius={[3,3,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-2 rounded-lg border bg-card p-5">
            <h2 className="text-sm font-semibold mb-1">Phân loại bệnh</h2>
            <p className="text-xs text-muted-foreground mb-4">Tỷ lệ các loại bệnh phát hiện</p>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>
                    {pieData.map((e) => <Cell key={e.name} fill={e.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 12 }} formatter={(v: number) => `${v}%`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="mt-2 space-y-2">
              {pieData.map((d) => (
                <li key={d.name} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <span className="size-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                    <span className="text-foreground">{d.name}</span>
                  </span>
                  <span className="text-muted-foreground tabular-nums">{d.value}%</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
