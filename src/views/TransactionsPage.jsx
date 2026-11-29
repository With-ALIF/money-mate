"use client";

import { useMemo, useState } from "react";
import dayjs from "dayjs";
import isSameOrAfter from "dayjs/plugin/isSameOrAfter";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import {
  Pencil,
  Trash2,
  Search,
  Receipt,
  ArrowUpDown,
  FileDown,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Wallet,
} from "lucide-react";
import { AppLayout } from "@/layouts/AppLayout";
import { TransactionDialog } from "@/components/TransactionDialog";
import { ReportDialog } from "@/components/ReportDialog";
import { useFinance } from "@/context/FinanceContext";
import { useBalances } from "@/hooks/useBalances";
import { now } from "@/lib/date";
import { AccountIcon } from "@/components/AccountIcon";
import { inRange } from "@/utils/finance";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { PageHeader, Panel, EmptyState, StatCard } from "@/components/ui-kit";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { generatePdfReport } from "@/utils/pdfReport";
dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);
const RANGES = [
  { key: "all", label: "All" },
  { key: "today", label: "Today" },
  { key: "yesterday", label: "Yesterday" },
  { key: "week", label: "This Week" },
  { key: "month", label: "This Month" },
  { key: "year", label: "This Year" },
  { key: "custom", label: "Custom..." },
];
function TransactionsPage() {
  const { transactions, accounts, incomeCategories, expenseCategories, deleteTransaction, ready } =
    useFinance();
  const b = useBalances();
  const [query, setQuery] = useState("");
  const [range, setRange] = useState("all");
  const [type, setType] = useState("all");
  const [account, setAccount] = useState("all");
  const [category, setCategory] = useState("all");
  const [sortDesc, setSortDesc] = useState(true);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [customFromDate, setCustomFromDate] = useState(now().startOf("month").format("YYYY-MM-DD"));
  const [customToDate, setCustomToDate] = useState(now().endOf("month").format("YYYY-MM-DD"));
  const [customRangeOpen, setCustomRangeOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;
  const isFiltered =
    query !== "" || range !== "all" || type !== "all" || account !== "all" || category !== "all";
  const clearFilters = () => {
    setQuery("");
    setRange("all");
    setType("all");
    setAccount("all");
    setCategory("all");
    setPage(1);
  };
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return transactions
      .filter((t) => {
        if (range === "custom") {
          const txDate = dayjs(t.date);
          const fromDate = dayjs(customFromDate);
          const toDate = dayjs(customToDate);
          return txDate.isSameOrAfter(fromDate, "day") && txDate.isSameOrBefore(toDate, "day");
        }
        return inRange(t.date, range);
      })
      .filter((t) => type === "all" || t.type === type)
      .filter((t) => account === "all" || t.accountId === account)
      .filter((t) => category === "all" || t.category === category)
      .filter((t) => {
        if (!q) return true;
        const dateStr = dayjs(t.date).format("DD MMM YYYY").toLowerCase();
        const amountStr = t.amount.toString();
        const accountName = b.accountName(t.accountId).toLowerCase();
        return (
          t.title.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          dateStr.includes(q) ||
          accountName.includes(q) ||
          t.type.includes(q) ||
          amountStr.includes(q)
        );
      })
      .sort((a, c) => (sortDesc ? c.date.localeCompare(a.date) : a.date.localeCompare(c.date)));
  }, [
    transactions,
    query,
    range,
    customFromDate,
    customToDate,
    type,
    account,
    category,
    sortDesc,
    b,
  ]);
  const totalIncome = useMemo(
    () => rows.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0),
    [rows],
  );
  const totalExpense = useMemo(
    () => rows.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0),
    [rows],
  );
  const finalBalance = totalIncome - totalExpense;
  // Reset to page 1 when filters change
  const resetPage = () => setPage(1);
  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  // PDF generation for current filtered transactions
  const generatePDFDirect = async () => {
    if (!rows.length) {
      toast.error("No transactions to export");
      return;
    }
    const income = rows.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const expense = rows.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    let from;
    let to = now().format("YYYY-MM-DD");
    if (range === "custom") {
      from = customFromDate;
      to = customToDate;
    } else if (range === "all") {
      from = transactions.reduce((m, t) => (t.date < m ? t.date : m), now().format("YYYY-MM-DD"));
      to = transactions.reduce((m, t) => (t.date > m ? t.date : m), from);
    } else if (range === "today") {
      from = to;
    } else if (range === "yesterday") {
      from = to = now().subtract(1, "day").format("YYYY-MM-DD");
    } else if (range === "week") {
      from = now().startOf("week").format("YYYY-MM-DD");
    } else if (range === "month") {
      from = now().startOf("month").format("YYYY-MM-DD");
    } else {
      from = now().startOf("year").format("YYYY-MM-DD");
    }
    await generatePdfReport({
      rows,
      type: type === "all" ? "both" : type,
      from,
      to,
      fileName: `transactions-${now().format("YYYYMMDD-HHmm")}.pdf`,
      income,
      expense,
      accountName: (id) => b.accountName(id),
    });
    toast.success("PDF downloaded");
  };
  const selectCls =
    "h-10 rounded-lg border border-input bg-card px-3 text-sm outline-none focus:ring-2 focus:ring-ring/40";
  return (
    <AppLayout>
      <PageHeader
        title="Transactions"
        subtitle={`${rows.length} transaction${rows.length === 1 ? "" : "s"}`}
        action={
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2" onClick={generatePDFDirect}>
              <FileDown className="h-4 w-4" /> <span className="hidden sm:inline">PDF</span> Report
            </Button>
          </div>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <StatCard
          label="Total Income"
          value={b.money(totalIncome)}
          icon={TrendingUp}
          tone="success"
          hint={`${rows.filter((t) => t.type === "income").length} transactions`}
        />
        <StatCard
          label="Total Expense"
          value={b.money(totalExpense)}
          icon={TrendingDown}
          tone="danger"
          hint={`${rows.filter((t) => t.type === "expense").length} transactions`}
        />
        <StatCard
          label="Final Balance"
          value={b.money(finalBalance)}
          icon={Wallet}
          tone="primary"
          hint={finalBalance >= 0 ? "Net positive" : "Net negative"}
        />
      </div>

      <Panel className="mb-4">
        <div className="space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search title or category"
              value={query}
              onChange={(e) => {
                setPage(1);
                setQuery(e.target.value);
              }}
            />
          </div>

          <div className="grid gap-2 sm:grid-cols-4">
            <Select
              value={range}
              onValueChange={(v) => {
                setPage(1);
                if (v === "custom") {
                  setCustomRangeOpen(true);
                } else {
                  setRange(v);
                }
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a range" />
              </SelectTrigger>
              <SelectContent>
                {RANGES.map((r) => (
                  <SelectItem key={r.key} value={r.key}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <select
              className={selectCls}
              value={type}
              onChange={(e) => {
                setPage(1);
                setType(e.target.value);
              }}
            >
              <option value="all">All types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
            <select
              className={selectCls}
              value={account}
              onChange={(e) => {
                setPage(1);
                setAccount(e.target.value);
              }}
            >
              <option value="all">All accounts</option>
              {accounts
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
            </select>
            <select
              className={selectCls}
              value={category}
              onChange={(e) => {
                setPage(1);
                setCategory(e.target.value);
              }}
            >
              <option value="all">All categories</option>
              {[...incomeCategories, ...expenseCategories]
                .filter((c, i, arr) => arr.indexOf(c) === i)
                .map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
            </select>
          </div>

          {isFiltered && (
            <div className="flex justify-end">
              <Button
                variant="ghost"
                size="sm"
                className="gap-1.5 text-xs text-muted-foreground hover:text-destructive"
                onClick={clearFilters}
              >
                <Trash2 className="h-3.5 w-3.5" /> Clear Filters
              </Button>
            </div>
          )}
        </div>
      </Panel>

      <Panel>
        {!ready ? (
          <div className="space-y-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-12 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title="No transactions found"
            description="Try adjusting your filters or add a new record."
          />
        ) : (
          <div className="-mx-4 overflow-x-auto sm:mx-0">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-4 py-3 font-semibold">
                    <button
                      className="inline-flex items-center gap-1"
                      onClick={() => setSortDesc((s) => !s)}
                    >
                      Date <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 font-semibold">Title</th>
                  <th className="px-4 py-3 font-semibold">Account</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Type</th>
                  <th className="px-4 py-3 text-right font-semibold">Amount</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {pageRows.map((t) => (
                  <tr key={t.id} className="border-b border-border/60 transition">
                    <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                      {dayjs(t.date).format("DD MMM YYYY")}
                    </td>
                    <td className="max-w-[220px] truncate px-4 py-3 font-semibold capitalize">
                      {t.title}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                      <span className="inline-flex items-center gap-2">
                        <AccountIcon accountId={t.accountId} sizeClassName="h-4 w-4" />
                        {b.accountName(t.accountId)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-muted-foreground capitalize">
                      {t.category}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-1 text-xs font-semibold capitalize",
                          t.type === "income"
                            ? "bg-success-soft text-success"
                            : "bg-danger-soft text-danger",
                        )}
                      >
                        {t.type}
                      </span>
                    </td>
                    <td
                      className={cn(
                        "whitespace-nowrap px-4 py-3 text-right font-bold",
                        t.type === "income" ? "text-success" : "text-danger",
                      )}
                    >
                      {t.type === "income" ? "+" : "-"}
                      {b.money(t.amount)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <button
                        aria-label="Edit"
                        className="rounded-lg p-2 text-muted-foreground transition"
                        onClick={() => {
                          setEditing(t);
                          setOpen(true);
                        }}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        aria-label="Delete"
                        className="rounded-lg p-2 text-muted-foreground transition"
                        onClick={() => setPendingDelete(t)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {rows.length > 0 && totalPages > 1 && (
          <div className="mt-8 flex justify-center items-center gap-4">
            <Button
              variant="outline"
              size="icon"
              className="size-9"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm font-medium">
              Page {safePage} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="icon"
              className="size-9"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </Panel>

      <TransactionDialog open={open} onOpenChange={setOpen} transaction={editing} />

      <ReportDialog open={reportOpen} onOpenChange={setReportOpen} />

      <CustomRangeDialog
        open={customRangeOpen}
        onOpenChange={setCustomRangeOpen}
        from={customFromDate}
        to={customToDate}
        onApply={(from, to) => {
          if (dayjs(from).isAfter(dayjs(to))) {
            toast.error("'From' date cannot be after 'To' date.");
            return;
          }
          setCustomFromDate(from);
          setCustomToDate(to);
          setRange("custom");
        }}
      />

      <AlertDialog open={!!pendingDelete} onOpenChange={(v) => !v && setPendingDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this transaction?</AlertDialogTitle>
            <AlertDialogDescription>
              “{pendingDelete?.title}” will be removed permanently and account balances will update.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pendingDelete) deleteTransaction(pendingDelete.id);
                setPendingDelete(null);
                toast.success("Transaction deleted");
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
}
import { useEffect } from "react";
function CustomRangeDialog({ open, onOpenChange, from, to, onApply }) {
  const [localFrom, setLocalFrom] = useState(from);
  const [localTo, setLocalTo] = useState(to);
  useEffect(() => {
    if (open) {
      setLocalFrom(from);
      setLocalTo(to);
    }
  }, [open, from, to]);
  const handleApply = () => {
    if (dayjs(localFrom).isAfter(dayjs(localTo))) {
      toast.error("'From' date cannot be after 'To' date.");
      return;
    }
    onApply(localFrom, localTo);
    onOpenChange(false);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Select Custom Date Range</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-4 py-4">
          <div className="space-y-1.5">
            <Label>From</Label>
            <Input type="date" value={localFrom} onChange={(e) => setLocalFrom(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>To</Label>
            <Input type="date" value={localTo} onChange={(e) => setLocalTo(e.target.value)} />
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleApply}>Apply Range</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default TransactionsPage;
