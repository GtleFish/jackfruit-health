import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { PageHeader } from "../components/PageHeader";

export const Route = createFileRoute("/lich-su")({
  head: () => ({ meta: [{ title: "Lịch sử quét — Quản lý Sâu bệnh Mít" }] }),
  component: ScanHistory,
});

type Row = { id: string; time: string; healthy: boolean; disease: string; confidence: number };

const rows: Row[] = [
  { id: "SCN-1284", time: "2026-06-03 09:42", healthy: false, disease: "Thối trái",    confidence: 94 },
  { id: "SCN-1283", time: "2026-06-03 09:15", healthy: true,  disease: "—",            confidence: 98 },
  { id: "SCN-1282", time: "2026-06-03 08:50", healthy: false, disease: "Sâu đục trái", confidence: 87 },
  { id: "SCN-1281", time: "2026-06-02 17:22", healthy: true,  disease: "—",            confidence: 96 },
  { id: "SCN-1280", time: "2026-06-02 15:10", healthy: false, disease: "Bệnh thán thư",confidence: 81 },
  { id: "SCN-1279", time: "2026-06-02 11:45", healthy: true,  disease: "—",            confidence: 92 },
  { id: "SCN-1278", time: "2026-06-01 16:30", healthy: false, disease: "Phấn trắng",   confidence: 78 },
  { id: "SCN-1277", time: "2026-06-01 10:05", healthy: true,  disease: "—",            confidence: 99 },
];

function ScanHistory() {
  const [q, setQ] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const filtered = useMemo(() => rows.filter((r) => {
    const matches = `${r.id} ${r.disease}`.toLowerCase().includes(q.toLowerCase());
    const date = r.time.slice(0, 10);
    const okFrom = !from || date >= from;
    const okTo = !to || date <= to;
    return matches && okFrom && okTo;
  }), [q, from, to]);

  return (
    <>
      <PageHeader title="Lịch sử quét" subtitle={`${filtered.length} kết quả`} />
      <div className="p-8 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Tìm theo ID hoặc loại bệnh..."
              className="w-full h-10 pl-9 pr-3 rounded-md border bg-card text-sm outline-none focus:ring-2 focus:ring-brand/30"
            />
          </div>
          <div className="flex items-center gap-2 text-sm">
            <label className="text-muted-foreground">Từ</label>
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="h-10 px-3 rounded-md border bg-card outline-none" />
            <label className="text-muted-foreground">Đến</label>
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="h-10 px-3 rounded-md border bg-card outline-none" />
          </div>
        </div>

        <div className="rounded-lg border bg-card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/60 text-muted-foreground">
              <tr className="text-left">
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Thời gian</th>
                <th className="px-4 py-3 font-medium">Kết quả</th>
                <th className="px-4 py-3 font-medium">Loại bệnh</th>
                <th className="px-4 py-3 font-medium w-56">Độ tin cậy</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r, i) => (
                <tr key={r.id} className={i % 2 === 0 ? "bg-card" : "bg-muted/30"}>
                  <td className="px-4 py-3 font-mono text-xs text-foreground">{r.id}</td>
                  <td className="px-4 py-3 text-muted-foreground tabular-nums">{r.time}</td>
                  <td className="px-4 py-3">
                    {r.healthy ? (
                      <span className="inline-flex items-center rounded-full bg-success-soft text-success px-2.5 py-0.5 text-xs font-medium">Khoẻ</span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-warn-soft text-warn px-2.5 py-0.5 text-xs font-medium">Bệnh</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-foreground">{r.disease}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                        <div
                          className={r.healthy ? "h-full bg-success" : "h-full bg-warn"}
                          style={{ width: `${r.confidence}%` }}
                        />
                      </div>
                      <span className="text-xs text-muted-foreground tabular-nums w-9 text-right">{r.confidence}%</span>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">Không có kết quả phù hợp</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
