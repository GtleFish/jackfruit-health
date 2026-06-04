import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle } from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import { PageHeader } from "../components/PageHeader";

export const Route = createFileRoute("/xu-huong")({
  head: () => ({ meta: [{ title: "Xu hướng dịch bệnh — Quản lý Sâu bệnh Mít" }] }),
  component: Trends,
});

const data = [
  { w: "T1",  thoi: 12, sau: 8  },
  { w: "T2",  thoi: 15, sau: 10 },
  { w: "T3",  thoi: 18, sau: 12 },
  { w: "T4",  thoi: 14, sau: 14 },
  { w: "T5",  thoi: 22, sau: 16 },
  { w: "T6",  thoi: 25, sau: 18 },
  { w: "T7",  thoi: 28, sau: 20 },
  { w: "T8",  thoi: 24, sau: 22 },
  { w: "T9",  thoi: 30, sau: 25 },
  { w: "T10", thoi: 34, sau: 27 },
  { w: "T11", thoi: 32, sau: 29 },
  { w: "T12", thoi: 38, sau: 31 },
];

function Trends() {
  const last = data[data.length - 1];
  const total = last.thoi + last.sau;
  const show = total > 30;

  return (
    <>
      <PageHeader title="Xu hướng dịch bệnh" subtitle="Biến động sâu bệnh trong 12 tuần gần nhất" />
      <div className="p-8 space-y-6">
        {show && (
          <div className="rounded-lg border border-warn/30 bg-warn-soft p-4 flex items-start gap-3">
            <AlertTriangle className="size-5 text-warn shrink-0 mt-0.5" />
            <div className="text-sm">
              <div className="font-medium text-warn">Cảnh báo</div>
              <div className="text-foreground/80">Tỷ lệ sâu bệnh tuần này tăng 12% so với tuần trước.</div>
            </div>
          </div>
        )}

        <div className="rounded-lg border bg-card p-5">
          <h2 className="text-sm font-semibold mb-1">Xu hướng 12 tuần</h2>
          <p className="text-xs text-muted-foreground mb-4">Số ca phát hiện theo loại bệnh</p>
          <div className="h-96">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="w" tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                <Line type="monotone" dataKey="thoi" name="Thối trái" stroke="#D05538" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                <Line type="monotone" dataKey="sau"  name="Sâu đục"  stroke="#854F0B" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </>
  );
}
