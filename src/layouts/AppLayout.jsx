"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ArrowLeftRight,
  Receipt,
  Wallet,
  BarChart3,
  User,
  Plus,
  Loader2,
  LogOut,
} from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { TransactionDialog } from "@/components/TransactionDialog";
import { useAuth } from "@/context/AuthContext";
import { UserAvatar } from "@/components/UserAvatar";
const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/transactions", label: "Transactions", icon: Receipt },
  { to: "/wallets", label: "Wallets", icon: Wallet },
  { to: "/transfer", label: "Transfer", icon: ArrowLeftRight },
  { to: "/chart", label: "Charts", icon: BarChart3 },
  { to: "/settings", label: "Profile", icon: User },
];
export function AppLayout({ children, lockDesktopScroll = false }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { ready, user, signOut } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (ready && !user) router.replace("/auth");
  }, [ready, user, router]);
  if (!ready || !user) {
    return (
      <div className="grid min-h-screen place-items-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }
  return (
    <div
      className={cn(
        "min-h-screen bg-background",
        lockDesktopScroll && "lg:h-dvh lg:overflow-hidden",
      )}
    >
      {}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-sidebar px-4 py-6 lg:flex">
        <Brand />
        <nav className="mt-8 flex flex-1 flex-col gap-1">
          {NAV.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              href={to}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                pathname === to && "bg-sidebar-accent text-sidebar-accent-foreground",
              )}
            >
              <Icon className="h-[18px] w-[18px]" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="mt-auto space-y-2">
          <div className="flex items-center gap-2 rounded-xl border border-border bg-card p-2.5">
            <UserAvatar
              photoUrl={user.photoUrl}
              displayName={user.displayName}
              email={user.email}
              className="h-8 w-8 text-xs font-bold"
            />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-semibold">{user.name}</span>
              <span className="block truncate text-[11px] text-muted-foreground">{user.email}</span>
            </span>
          </div>
          <button
            type="button"
            onClick={signOut}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
          >
            <LogOut className="h-[18px] w-[18px]" />
            Log Out
          </button>
        </div>
      </aside>

      {}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-border bg-card/90 px-4 py-3 backdrop-blur lg:hidden">
        <Brand />
        <div className="flex items-center gap-2">
          {pathname === "/dashboard" && (
            <button
              onClick={() => setOpen(true)}
              aria-label="Add transaction"
              className="rounded-xl bg-primary p-2.5 text-primary-foreground shadow-card"
            >
              <Plus className="h-4 w-4" />
            </button>
          )}
          <UserAvatar
            photoUrl={user.photoUrl}
            displayName={user.displayName}
            email={user.email}
            className="h-9 w-9 border border-border text-xs font-bold"
          />
          <button
            type="button"
            onClick={signOut}
            aria-label="Log out"
            title="Log out"
            className="rounded-xl border border-destructive/30 p-2 text-destructive transition-colors hover:bg-destructive/10"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      <main
        className={cn(
          "px-4 pb-28 pt-5 lg:ml-64 lg:px-8 lg:pb-10 lg:pt-8",
          lockDesktopScroll && "lg:flex lg:h-full lg:flex-col lg:overflow-hidden lg:pb-4 lg:pt-4",
        )}
      >
        {children}
      </main>

      {}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        {NAV.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            href={to}
            className={cn(
              "flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium text-muted-foreground transition-colors h-14",
              pathname === to && "text-primary",
            )}
          >
            <Icon className="h-5 w-5" />
          </Link>
        ))}
      </nav>

      <TransactionDialog open={open} onOpenChange={setOpen} />
    </div>
  );
}
function Brand() {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <img src="/icon.svg" alt="Money Mate Logo" className="h-9 w-9 rounded-lg" />
      <span className="min-w-0">
        <span className="block truncate text-sm font-bold tracking-tight text-primary">
          MoneyMate
        </span>
      </span>
    </div>
  );
}
