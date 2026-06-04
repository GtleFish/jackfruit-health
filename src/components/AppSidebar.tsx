import { Link, useRouterState } from "@tanstack/react-router";
import { BarChart2, ClipboardList, TrendingUp, BookOpen, Settings, Leaf } from "lucide-react";

const items = [
  { to: "/", label: "Tổng quan", icon: BarChart2 },
  { to: "/lich-su", label: "Lịch sử quét", icon: ClipboardList },
  { to: "/xu-huong", label: "Xu hướng dịch bệnh", icon: TrendingUp },
  { to: "/cam-nang", label: "Cẩm nang", icon: BookOpen },
  { to: "/cai-dat", label: "Cài đặt", icon: Settings },
] as const;

export function AppSidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <aside className="w-[220px] shrink-0 border-r bg-card flex flex-col">
      <div className="h-16 flex items-center gap-2 px-5 border-b">
        <div className="size-9 rounded-md bg-brand text-brand-foreground flex items-center justify-center">
          <Leaf className="size-5" />
        </div>
        <div className="leading-tight">
          <div className="text-sm font-semibold text-foreground">Mít Health</div>
          <div className="text-[11px] text-muted-foreground">Quản lý sâu bệnh</div>
        </div>
      </div>
      <nav className="flex-1 py-3">
        {items.map((it) => {
          const active = pathname === it.to;
          const Icon = it.icon;
          return (
            <Link
              key={it.to}
              to={it.to}
              className={`flex items-center gap-3 px-5 py-2.5 text-sm border-l-2 transition-colors ${
                active
                  ? "border-brand bg-brand-soft text-brand font-medium"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              <Icon className="size-4" />
              <span>{it.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t text-[11px] text-muted-foreground">
        v1.0 · © 2026 Mít Health
      </div>
    </aside>
  );
}
