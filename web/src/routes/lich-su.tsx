import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Search, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { PageHeader } from "../components/PageHeader";
import { api, type HistoryItem } from "../lib/api";

export const Route = createFileRoute("/lich-su")({
  head: () => ({ meta: [{ title: "Lịch sử quét — Quản lý Sâu bệnh Mít" }] }),
  component: ScanHistory,
});

const PAGE_SIZE = 20;

function formatDate(iso: string): string {
  // "2026-06-03 09:42:00" → "03/06/2026 09:42"
  const [datePart, timePart] = iso.split(" ");
  if (!datePart) return iso;
  const [y, m, d] = datePart.split("-");
  return `${d}/${m}/${y} ${timePart?.slice(0, 5) ?? ""}`;
}

function ScanHistory() {
  const [q, setQ]       = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo]     = useState("");
  const [page, setPage] = useState(0);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["history", page, from, to],
    queryFn: () =>
      api.history({
        limit:     PAGE_SIZE,
        offset:    page * PAGE_SIZE,
        ...(from ? { from_date: from } : {}),
        ...(to   ? { to_date:   to   } : {}),
      }),
  });

  // Client-side search theo label (server không hỗ trợ text search)
  const items: HistoryItem[] = (data?.items ?? []).filter((r) =>
    r.label.toLowerCase().includes(q.toLowerCase())
  );

  const totalPages = data ? Math.ceil(data.total / PAGE_SIZE) : 0;

  return (
    <>
      <PageHeader
        title="Lịch sử quét"
        subtitle={data ? `${data.total} kết quả` : "Đang tải..."}
      />
      <div className="p-8 space-y-4">

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => { setQ(e.target.value); setPage(0); }}
              placeholder="Tìm theo loại bệnh..."
              className="w-full h-10 pl-9 pr-3 rounded-md border bg-card text-sm outline-none focus:ring-2 focus:ring-brand/30"
            />
          </div>
          <div className="flex items-center gap-2 text-sm">
            <label className="text-muted-foreground">Từ</label>
            <input
              type="date" value={from}
              onChange={(e) => { setFrom(e.target.value); setPage(0); }}
              className="h-10 px-3 rounded-md border bg-card outline-none"
            />
            <label className="text-muted-foreground">Đến</label>
            <input
              type="date" value={to}
              onChange={(e) => { setTo(e.target.value); setPage(0); }}
              className="h-10 px-3 rounded-md border bg-card outline-none"
            />
          </div>
        </div>

        {/* Table */}
        {isError ? (
          <div className="rounded-lg border border-warn/30 bg-warn-soft p-4 text-sm text-warn">
            Không kết nối được backend. Hãy đảm bảo server đang chạy tại{" "}
            <code className="font-mono">http://localhost:8000</code>.
          </div>
        ) : (
          <div className="rounded-lg border bg-card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/60 text-muted-foreground">
                <tr className="text-left">
                  <th className="px-4 py-3 font-medium">ID</th>
                  <th className="px-4 py-3 font-medium">Thời gian</th>
                  <th className="px-4 py-3 font-medium">Kết quả</th>
                  <th className="px-4 py-3 font-medium">Nhãn</th>
                  <th className="px-4 py-3 font-medium w-56">Độ tin cậy</th>
                </tr>
              </thead>
              <tbody>
                {isLoading && (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center">
                      <Loader2 className="size-5 animate-spin mx-auto text-muted-foreground" />
                    </td>
                  </tr>
                )}
                {!isLoading && items.map((r, i) => (
                  <tr key={r.id} className={i % 2 === 0 ? "bg-card" : "bg-muted/30"}>
                    <td className="px-4 py-3 font-mono text-xs text-foreground">
                      #{String(r.id).padStart(4, "0")}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground tabular-nums">
                      {formatDate(r.scanned_at)}
                    </td>
                    <td className="px-4 py-3">
                      {r.is_healthy ? (
                        <span className="inline-flex items-center rounded-full bg-success-soft text-success px-2.5 py-0.5 text-xs font-medium">
                          Khoẻ
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-warn-soft text-warn px-2.5 py-0.5 text-xs font-medium">
                          Bệnh
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-foreground">{r.label}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                          <div
                            className={r.is_healthy ? "h-full bg-success" : "h-full bg-warn"}
                            style={{ width: `${r.confidence}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground tabular-nums w-12 text-right">
                          {r.confidence.toFixed(1)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
                {!isLoading && items.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">
                      Không có kết quả phù hợp
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              Trang {page + 1} / {totalPages} — {data?.total} bản ghi
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                className="p-1.5 rounded hover:bg-muted disabled:opacity-40"
              >
                <ChevronLeft className="size-4" />
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={page >= totalPages - 1}
                className="p-1.5 rounded hover:bg-muted disabled:opacity-40"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
