import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "../components/PageHeader";

export const Route = createFileRoute("/cai-dat")({
  head: () => ({ meta: [{ title: "Cài đặt — Quản lý Sâu bệnh Mít" }] }),
  component: SettingsPage,
});

function Row({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-6 py-4 border-t first:border-t-0">
      <div>
        <div className="text-sm font-medium text-foreground">{label}</div>
        {hint && <div className="text-xs text-muted-foreground mt-0.5">{hint}</div>}
      </div>
      <div>{children}</div>
    </div>
  );
}

function SettingsPage() {
  return (
    <>
      <PageHeader title="Cài đặt" subtitle="Quản lý tài khoản và tuỳ chọn hệ thống" />
      <div className="p-8 max-w-3xl space-y-6">
        <section className="rounded-lg border bg-card p-5">
          <h2 className="text-sm font-semibold mb-2">Thông tin tài khoản</h2>
          <Row label="Tên hiển thị" hint="Tên hiển thị trong báo cáo">
            <input defaultValue="Nông trại An Giang" className="h-9 px-3 rounded-md border bg-card text-sm w-64 outline-none focus:ring-2 focus:ring-brand/30" />
          </Row>
          <Row label="Email" hint="Nhận thông báo cảnh báo dịch bệnh">
            <input defaultValue="admin@mit-farm.vn" className="h-9 px-3 rounded-md border bg-card text-sm w-64 outline-none focus:ring-2 focus:ring-brand/30" />
          </Row>
        </section>

        <section className="rounded-lg border bg-card p-5">
          <h2 className="text-sm font-semibold mb-2">Thông báo</h2>
          <Row label="Cảnh báo dịch bệnh" hint="Gửi email khi tỷ lệ bệnh vượt ngưỡng">
            <input type="checkbox" defaultChecked className="size-4 accent-[color:var(--brand)]" />
          </Row>
          <Row label="Báo cáo hàng tuần" hint="Tổng hợp số liệu vào thứ Hai">
            <input type="checkbox" defaultChecked className="size-4 accent-[color:var(--brand)]" />
          </Row>
        </section>

        <div className="flex justify-end">
          <button className="h-10 px-5 rounded-md bg-brand text-brand-foreground text-sm font-medium hover:opacity-90">
            Lưu thay đổi
          </button>
        </div>
      </div>
    </>
  );
}
