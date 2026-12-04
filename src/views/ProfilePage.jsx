"use client";

import { useMemo, useState } from "react";
import dayjs from "dayjs";
import {
  ChevronRight,
  Lock,
  Loader2,
  CheckCircle2,
  Tags,
  Trash2,
  AlertTriangle,
  User as UserIcon,
  Mail,
  CalendarDays,
  ShieldCheck,
  Wallet,
  Receipt,
  Eye,
  EyeOff,
  Check,
} from "lucide-react";
import { AppLayout } from "@/layouts/AppLayout";
import { PageHeader, Panel } from "@/components/ui-kit";
import { useAuth } from "@/context/AuthContext";
import { useFinance } from "@/context/FinanceContext";
import { now } from "@/lib/date";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { UserAvatar } from "@/components/UserAvatar";
import { toast } from "sonner";
import { CategoryManager } from "@/components/CategoryManager";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

function getPasswordStrength(pw) {
  if (!pw) return { score: 0, label: "" };
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  if (score <= 1) return { score: 1, label: "Weak — use 6+ characters" };
  if (score === 2) return { score: 2, label: "Fair — add numbers or uppercase" };
  if (score === 3) return { score: 3, label: "Good — add a symbol to make it strong" };
  return { score: 4, label: "Strong password" };
}

function ProfilePage() {
  const { user, updatePassword, verifyPassword } = useAuth();
  const { categories, transactions, accounts, deleteAllTransactions } = useFinance();
  const [catOpen, setCatOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);
  const [deleteTxOpen, setDeleteTxOpen] = useState(false);
  const [deleteTxPassword, setDeleteTxPassword] = useState("");
  const [deletingAllTx, setDeletingAllTx] = useState(false);

  const memberSince = user?.createdAt
    ? dayjs(user.createdAt).format("DD MMM YYYY")
    : now().format("DD MMM YYYY");
  const enabledCount = categories.filter((c) => c.is_enabled).length;
  const categoryPercent =
    categories.length > 0 ? Math.round((enabledCount / categories.length) * 100) : 0;

  const strength = useMemo(() => getPasswordStrength(newPassword), [newPassword]);
  const passwordsMatch =
    newPassword.length >= 6 && confirmPassword.length > 0 && newPassword === confirmPassword;
  const passwordsMismatch = confirmPassword.length > 0 && newPassword !== confirmPassword;
  const canSubmitPassword = Boolean(currentPassword) && passwordsMatch && !changingPassword;

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("All fields are required");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }
    if (currentPassword === newPassword) {
      toast.error("New password must be different from current password");
      return;
    }
    setChangingPassword(true);
    try {
      await updatePassword({ currentPassword, newPassword });
      toast.success("Password updated successfully");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowCurrentPassword(false);
    } catch (err) {
      toast.error(err?.message || "Failed to update password");
    } finally {
      setChangingPassword(false);
    }
  };

  const handleDeleteAllTransactions = async (e) => {
    e.preventDefault();
    if (!deleteTxPassword) {
      toast.error("Please enter your password to confirm");
      return;
    }
    setDeletingAllTx(true);
    try {
      await verifyPassword(deleteTxPassword);
      await deleteAllTransactions();
      toast.success("All transactions have been permanently deleted");
      setDeleteTxPassword("");
      setDeleteTxOpen(false);
    } catch (err) {
      toast.error(err?.message || "Failed to delete transactions");
    } finally {
      setDeletingAllTx(false);
    }
  };

  return (
    <AppLayout lockDesktopScroll>
      <PageHeader title="Profile" subtitle="Manage your account, security, and preferences" />

      <div className="lg:flex lg:min-h-0 lg:flex-1 lg:flex-col lg:overflow-hidden">
        <div className="mx-auto w-full max-w-5xl space-y-5 lg:flex lg:min-h-0 lg:flex-1 lg:flex-col lg:justify-between lg:space-y-3">
        <section className="card-surface overflow-hidden">
          <div className="relative h-24 overflow-hidden bg-gradient-to-r from-primary/15 via-primary/10 to-primary/5 sm:h-28 lg:h-16">
            <div className="pointer-events-none absolute -right-8 -top-10 h-44 w-44 rounded-full bg-primary/15" />
            <div className="pointer-events-none absolute right-28 top-6 h-20 w-20 rounded-full bg-card/50" />
          </div>

          <div className="px-5 pb-5 sm:px-6 sm:pb-6 lg:px-5 lg:pb-4">
            <div className="-mt-10 flex flex-col gap-4 sm:-mt-12 sm:flex-row sm:items-end sm:justify-between lg:-mt-8">
              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end">
                <UserAvatar
                  photoUrl={user?.photoUrl}
                  displayName={user?.displayName}
                  email={user?.email}
                  className="h-20 w-20 text-2xl font-bold ring-4 ring-card sm:h-24 sm:w-24 lg:h-16 lg:w-16 lg:text-lg"
                />
                <div className="pb-1 lg:pb-0">
                  <h2 className="text-xl font-bold tracking-tight sm:text-2xl lg:text-lg">
                    {user?.name ?? "Money Mate User"}
                  </h2>
                  <p className="text-sm text-muted-foreground lg:text-xs">{user?.email ?? ""}</p>
                  <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary lg:mt-1 lg:text-[11px]">
                    <CalendarDays className="h-3 w-3" />
                    Member since {memberSince}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 divide-y divide-border/70 rounded-2xl border border-border/70 bg-muted/25 sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:mt-3">
              <div className="flex items-center gap-3 px-4 py-3.5 sm:justify-center lg:py-2">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary lg:h-8 lg:w-8">
                  <Wallet className="h-5 w-5 lg:h-4 lg:w-4" />
                </span>
                <div>
                  <p className="text-lg font-bold leading-none lg:text-base">{accounts.length}</p>
                  <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground lg:mt-0.5 lg:text-[10px]">
                    Wallets
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 px-4 py-3.5 sm:justify-center lg:py-2">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-success-soft text-success lg:h-8 lg:w-8">
                  <Receipt className="h-5 w-5 lg:h-4 lg:w-4" />
                </span>
                <div>
                  <p className="text-lg font-bold leading-none lg:text-base">{transactions.length}</p>
                  <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground lg:mt-0.5 lg:text-[10px]">
                    Records
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 px-4 py-3.5 sm:justify-center lg:py-2">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-warning-soft text-warning lg:h-8 lg:w-8">
                  <Tags className="h-5 w-5 lg:h-4 lg:w-4" />
                </span>
                <div>
                  <p className="text-lg font-bold leading-none lg:text-base">{enabledCount}</p>
                  <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground lg:mt-0.5 lg:text-[10px]">
                    Categories
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="grid gap-5 lg:grid-cols-12 lg:items-stretch lg:gap-4">
          <div className="flex flex-col gap-5 lg:col-span-5 lg:gap-3">
            <Panel title="Account details" className="flex-1 lg:p-4">
              <div className="divide-y divide-border/60">
                <div className="flex items-center gap-3 pb-3.5 lg:pb-2.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary-soft text-primary lg:h-8 lg:w-8">
                    <UserIcon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      Full Name
                    </p>
                    <p className="truncate text-sm font-semibold text-foreground">
                      {user?.name ?? "Money Mate User"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-3.5 lg:pt-2.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary-soft text-primary lg:h-8 lg:w-8">
                    <Mail className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      Email Address
                    </p>
                    <p className="truncate text-sm font-semibold text-foreground">
                      {user?.email ?? "—"}
                    </p>
                  </div>
                </div>
              </div>
            </Panel>

            <button type="button" onClick={() => setCatOpen(true)} className="w-full text-left">
              <Panel className="transition-colors hover:bg-accent/40 lg:p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-primary-soft text-primary lg:h-8 lg:w-8">
                      <Tags className="h-5 w-5 lg:h-4 lg:w-4" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold">Categories</h3>
                      <p className="text-xs text-muted-foreground">
                        {enabledCount} of {categories.length} enabled
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </div>

                <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-muted lg:mt-2.5">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-300"
                    style={{ width: `${categoryPercent}%` }}
                  />
                </div>
              </Panel>
            </button>
            <CategoryManager open={catOpen} onOpenChange={setCatOpen} />
          </div>

          <div className="flex flex-col lg:col-span-7">
            <Panel className="flex flex-1 flex-col justify-between lg:p-4">
              <div className="mb-5 flex items-center gap-3 lg:mb-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-warning-soft text-warning lg:h-8 lg:w-8">
                  <ShieldCheck className="h-5 w-5 lg:h-4 lg:w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold sm:text-base">Security &amp; password</h3>
                  <p className="text-xs text-muted-foreground">
                    Update your password to keep your account protected
                  </p>
                </div>
              </div>

              <form onSubmit={handlePasswordChange} className="space-y-4 lg:space-y-2.5">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Current Password
                  </Label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      type={showCurrentPassword ? "text" : "password"}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter current password"
                      className="pl-9 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword((prev) => !prev)}
                      aria-label={showCurrentPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {showCurrentPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      New Password
                    </Label>
                    <Input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min. 6 characters"
                    />
                    {newPassword.length > 0 && (
                      <div className="space-y-1 pt-1">
                        <div className="grid grid-cols-4 gap-1.5">
                          {[1, 2, 3, 4].map((level) => (
                            <span
                              key={level}
                              className={cn(
                                "h-1 rounded-full transition-colors",
                                strength.score >= level
                                  ? strength.score <= 1
                                    ? "bg-destructive"
                                    : strength.score === 2
                                      ? "bg-warning"
                                      : "bg-success"
                                  : "bg-muted",
                              )}
                            />
                          ))}
                        </div>
                        <p className="text-[11px] font-medium text-muted-foreground">
                          {strength.label}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Confirm New Password
                    </Label>
                    <Input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat new password"
                    />
                    {passwordsMatch && (
                      <p className="flex items-center gap-1 pt-1 text-[11px] font-medium text-success">
                        <Check className="h-3 w-3" />
                        Passwords match
                      </p>
                    )}
                    {passwordsMismatch && (
                      <p className="pt-1 text-[11px] font-medium text-destructive">
                        Passwords do not match
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-muted-foreground">
                    Use at least 6 characters. The button unlocks when both fields match.
                  </p>
                  <Button
                    type="submit"
                    disabled={!canSubmitPassword}
                    className="shrink-0 gap-2 rounded-full px-5"
                  >
                    {changingPassword ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4" />
                    )}
                    {changingPassword ? "Updating..." : "Update password"}
                  </Button>
                </div>
              </form>
            </Panel>
          </div>
        </div>

        <Panel className="border-destructive/25 bg-destructive/[0.04] lg:p-4">
          <div className="mb-4 flex items-center gap-3 lg:mb-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-destructive/15 text-destructive lg:h-8 lg:w-8">
              <AlertTriangle className="h-5 w-5 lg:h-4 lg:w-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-destructive sm:text-base">Danger zone</h3>
              <p className="text-xs text-muted-foreground">
                Permanent actions that cannot be undone
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-4 rounded-xl border border-destructive/20 bg-card p-4 sm:flex-row sm:items-center sm:justify-between lg:p-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold">Delete all transactions</h4>
                <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                  {transactions.length} record{transactions.length === 1 ? "" : "s"}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                {transactions.length > 0
                  ? "Removes every transaction record from the database and resets all wallet balances to zero."
                  : "No transaction records currently exist in the database."}
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={transactions.length === 0}
              onClick={() => setDeleteTxOpen(true)}
              className="shrink-0 gap-1.5 rounded-full border-destructive/40 px-4 text-destructive hover:bg-destructive hover:text-destructive-foreground"
            >
              <Trash2 className="h-4 w-4" />
              Delete all
            </Button>
          </div>
        </Panel>

        <Dialog
          open={deleteTxOpen}
          onOpenChange={(open) => {
            if (deletingAllTx) return;
            setDeleteTxOpen(open);
            if (!open) setDeleteTxPassword("");
          }}
        >
          <DialogContent className="rounded-2xl sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-destructive">
                <AlertTriangle className="h-5 w-5" />
                Delete All Transactions?
              </DialogTitle>
              <DialogDescription>
                This will permanently delete all {transactions.length} transaction record
                {transactions.length === 1 ? "" : "s"} from the entire database and reset all
                wallet balances to zero. This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleDeleteAllTransactions} className="space-y-4">
              <div className="space-y-1.5">
                <Label
                  htmlFor="confirm-delete-tx-password"
                  className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"
                >
                  Confirm Password
                </Label>
                <Input
                  id="confirm-delete-tx-password"
                  type="password"
                  value={deleteTxPassword}
                  onChange={(e) => setDeleteTxPassword(e.target.value)}
                  placeholder="Enter your account password"
                  autoComplete="current-password"
                  disabled={deletingAllTx}
                  autoFocus
                />
              </div>
              <DialogFooter className="gap-2 sm:gap-0">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setDeleteTxOpen(false);
                    setDeleteTxPassword("");
                  }}
                  disabled={deletingAllTx}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="destructive"
                  disabled={deletingAllTx || !deleteTxPassword}
                  className="gap-1.5"
                >
                  {deletingAllTx ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                  {deletingAllTx ? "Deleting..." : "Confirm & Delete All"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
        </div>
      </div>
    </AppLayout>
  );
}

export default ProfilePage;
