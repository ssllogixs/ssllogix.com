"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Inbox,
  Ticket,
  Mail,
  Bot,
  Image as ImageIcon,
  Activity,
  Settings,
  ShieldAlert,
  LogOut,
  Menu,
  X,
  ExternalLink,
  Layers,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const OPS_LINKS = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Leads", href: "/admin/leads", icon: Inbox },
  { label: "Support Tickets", href: "/admin/tickets", icon: Ticket },
  { label: "Subscribers", href: "/admin/subscribers", icon: Mail },
  { label: "AI Chats", href: "/admin/chats", icon: Bot },
  { label: "Media Library", href: "/admin/media", icon: ImageIcon },
  { label: "Uptime Monitors", href: "/admin/monitors", icon: Activity },
  { label: "Settings", href: "/admin/settings", icon: Settings },
  { label: "Audit Logs", href: "/admin/audit-logs", icon: ShieldAlert },
];

const CMS_LINKS = [
  { label: "Services (20)", href: "/admin/content/services" },
  { label: "Hero Slides", href: "/admin/content/hero-slides" },
  { label: "Case Studies", href: "/admin/content/case-studies" },
  { label: "Blog Posts", href: "/admin/content/posts" },
  { label: "Testimonials", href: "/admin/content/testimonials" },
  { label: "Client Logos", href: "/admin/content/clients" },
  { label: "Team Members", href: "/admin/content/team" },
  { label: "Careers", href: "/admin/content/careers" },
  { label: "FAQs", href: "/admin/content/faqs" },
  { label: "Core Pages", href: "/admin/content/pages" },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    toast.success("All admin sessions invalidated");
    router.push("/admin/login");
    router.refresh();
  };

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <Link href="/admin" className="font-display text-lg font-bold text-white">
          SSL <span className="text-[#00D4FF]">ADMIN</span>
        </Link>
        <Link
          href="/"
          target="_blank"
          title="Open live website"
          className="rounded-lg bg-white/5 p-1.5 text-white/60 hover:text-[#00D4FF]"
        >
          <ExternalLink className="h-4 w-4" />
        </Link>
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        <div className="space-y-1">
          <p className="px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">
            Operations
          </p>
          {OPS_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition",
                  active
                    ? "bg-[#006BFF]/25 text-[#00D4FF]"
                    : "text-white/75 hover:bg-white/5 hover:text-white"
                )}
              >
                <item.icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="space-y-1">
          <p className="flex items-center gap-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#FFA800]">
            <Layers className="h-3 w-3" />
            <span>Content CMS</span>
          </p>
          {CMS_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "block rounded-xl px-3 py-1.5 text-xs font-medium transition",
                  active
                    ? "bg-[#FF5A00]/20 text-[#FFA800]"
                    : "text-white/70 hover:bg-white/5 hover:text-white"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="border-t border-white/10 p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs font-semibold text-white/80 transition hover:border-red-400/40 hover:bg-red-500/15 hover:text-red-200"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out All Devices</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#050D26] text-[#F4F7FC]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-white/10 bg-[#0B1A42]/80 lg:block">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {/* Mobile Header + Drawer */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex items-center justify-between border-b border-white/10 bg-[#0B1A42]/90 px-4 py-3 lg:hidden">
          <Link href="/admin" className="font-display text-base font-bold text-white">
            SSL <span className="text-[#00D4FF]">ADMIN</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="rounded-lg border border-white/15 p-2 text-white"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </header>

        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-black/70" onClick={() => setMobileOpen(false)} />
            <aside className="absolute inset-y-0 left-0 w-64 border-r border-white/10 bg-[#0B1A42]">
              {navContent}
            </aside>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
