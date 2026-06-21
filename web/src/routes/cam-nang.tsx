import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ChevronDown, Loader2 } from "lucide-react";
import { PageHeader } from "../components/PageHeader";
import { api, type HandbookEntry } from "../lib/api";

export const Route = createFileRoute("/cam-nang")({
  head: () => ({ meta: [{ title: "Cẩm nang — Quản lý Sâu bệnh Mít" }] }),
  component: Guide,
});

// Màu header card theo slug
const CARD_COLORS: Record<string, string> = {
  "mit-khoe":  "#0F6E56",
  "mit-non":   "#1D9E75", // khoẻ — xanh lá
  "thoi-trai": "#D05538",
};
const FALLBACK_COLOR = "#6B4CA8";

function colorFor(slug: string): string {
  return CARD_COLORS[slug] ?? FALLBACK_COLOR;
}

function Section({ title, content, defaultOpen = false }: {
  title: string;
  content: string;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-t">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-foreground hover:bg-muted/50"
      >
        <span>{title}</span>
        <ChevronDown className={`size-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="px-4 pb-3 text-sm text-muted-foreground whitespace-pre-line">
          {content}
        </div>
      )}
    </div>
  );
}

function HandbookCard({ entry }: { entry: HandbookEntry }) {
  const color = colorFor(entry.slug);
  return (
    <div className="rounded-lg border bg-card overflow-hidden flex flex-col">
      <div className="px-5 py-4 text-white" style={{ backgroundColor: color }}>
        <div className="text-base font-semibold">{entry.title}</div>
        {entry.subtitle && (
          <div className="text-xs opacity-90 mt-0.5">{entry.subtitle}</div>
        )}
      </div>
      {entry.cause && (
        <Section title="Nguyên nhân" content={entry.cause} />
      )}
      {entry.symptoms && (
        <Section title="Triệu chứng" content={entry.symptoms} defaultOpen />
      )}
      {entry.treatment && (
        <Section title="Cách xử lý" content={entry.treatment} />
      )}
    </div>
  );
}

function Guide() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["handbook"],
    queryFn: api.handbook,
    staleTime: 5 * 60_000, // cache 5 phút
  });

  // Fetch chi tiết từng entry (vì list API không trả cause/symptoms/treatment)
  const slugs = data?.map((e) => e.slug) ?? [];
  const detailQueries = slugs.map((slug) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useQuery({
      queryKey: ["handbook", slug],
      queryFn: () => api.handbookDetail(slug),
      enabled: !!data,
      staleTime: 5 * 60_000,
    })
  );

  const allLoaded = detailQueries.every((q) => q.isSuccess);
  const entries = allLoaded ? detailQueries.map((q) => q.data!) : [];

  if (isLoading || (data && !allLoaded)) {
    return (
      <>
        <PageHeader title="Cẩm nang" subtitle="Đang tải..." />
        <div className="flex items-center justify-center h-64">
          <Loader2 className="size-8 animate-spin text-muted-foreground" />
        </div>
      </>
    );
  }

  if (isError) {
    return (
      <>
        <PageHeader title="Cẩm nang" subtitle="Không thể tải dữ liệu" />
        <div className="p-8">
          <div className="rounded-lg border border-warn/30 bg-warn-soft p-4 text-sm text-warn">
            Không kết nối được backend. Hãy đảm bảo server đang chạy tại{" "}
            <code className="font-mono">http://localhost:8000</code>.
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Cẩm nang"
        subtitle="Hướng dẫn nhận biết và xử lý các bệnh thường gặp trên cây mít"
      />
      <div className="p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {entries.map((entry) => (
            <HandbookCard key={entry.slug} entry={entry} />
          ))}
        </div>
      </div>
    </>
  );
}
