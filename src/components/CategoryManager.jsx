"use client";

import { useState, useMemo } from "react";
import {
  Tags,
  Plus,
  Pencil,
  Trash2,
  Search,
  ArrowDownLeft,
  ArrowUpRight,
  Loader2,
  X,
  Sparkles,
} from "lucide-react";
import { useFinance } from "@/context/FinanceContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function CategoryManager({ open, onOpenChange }) {
  const { categories, addCategory, updateCategory, deleteCategory, toggleCategory } = useFinance();
  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [adding, setAdding] = useState(false);
  const [formName, setFormName] = useState("");
  const [formType, setFormType] = useState("expense");
  const [pendingDelete, setPendingDelete] = useState(null);
  const [saving, setSaving] = useState(false);

  const formVisible = editingId !== null || adding;

  const filtered = useMemo(() => {
    let list = [...categories];
    if (tab === "income") list = list.filter((c) => c.is_income);
    if (tab === "expense") list = list.filter((c) => !c.is_income);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((c) => c.name.toLowerCase().includes(q));
    }
    return list.sort((a, b) => {
      if (a.is_default !== b.is_default) return a.is_default ? 1 : -1;
      if (a.is_income !== b.is_income) return a.is_income ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
  }, [categories, tab, search]);

  const customList = useMemo(() => filtered.filter((c) => !c.is_default), [filtered]);
  const defaultList = useMemo(() => filtered.filter((c) => c.is_default), [filtered]);

  const stats = useMemo(() => {
    const income = categories.filter((c) => c.is_income && c.is_enabled).length;
    const expense = categories.filter((c) => !c.is_income && c.is_enabled).length;
    const enabled = categories.filter((c) => c.is_enabled).length;
    const total = categories.length;
    const percent = total > 0 ? Math.round((enabled / total) * 100) : 0;
    return { total, income, expense, enabled, percent };
  }, [categories]);

  const openNew = () => {
    setEditingId(null);
    setAdding(true);
    setFormName("");
    setFormType(tab === "income" ? "income" : "expense");
  };

  const openEdit = (cat) => {
    setAdding(false);
    setEditingId(cat.id);
    setFormName(cat.name);
    setFormType(cat.is_income ? "income" : "expense");
  };

  const closeForm = () => {
    setEditingId(null);
    setAdding(false);
    setFormName("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = formName.trim();
    if (!trimmed) {
      toast.error("Category name is required");
      return;
    }
    const duplicate = categories.find(
      (c) =>
        c.name.toLowerCase() === trimmed.toLowerCase() &&
        c.is_income === (formType === "income") &&
        c.id !== editingId,
    );
    if (duplicate) {
      toast.error("Category already exists");
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await updateCategory(editingId, trimmed);
        toast.success("Category updated");
      } else {
        await addCategory(trimmed, formType === "income");
        toast.success("Category added");
      }
      closeForm();
    } catch {
      toast.error("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!pendingDelete) return;
    try {
      await deleteCategory(pendingDelete.id);
      toast.success("Category deleted");
      setPendingDelete(null);
    } catch {
      toast.error("Failed to delete category");
    }
  };

  const handleToggle = async (id, enabled) => {
    await toggleCategory(id, enabled);
  };

  const tabs = [
    { key: "all", label: "All", count: stats.enabled },
    { key: "income", label: "Income", count: stats.income },
    { key: "expense", label: "Expense", count: stats.expense },
  ];

  const renderCategoryRow = (cat) => (
    <div
      key={cat.id}
      className={cn(
        "group flex items-center gap-3 rounded-xl border border-border/80 bg-card px-3.5 py-2.5 transition-all hover:border-border hover:bg-accent/30",
        !cat.is_enabled && "bg-muted/30 opacity-60",
      )}
    >
      <span
        className={cn(
          "grid h-8 w-8 shrink-0 place-items-center rounded-lg",
          cat.is_income ? "bg-success-soft text-success" : "bg-danger-soft text-danger",
        )}
      >
        {cat.is_income ? (
          <ArrowDownLeft className="h-4 w-4" />
        ) : (
          <ArrowUpRight className="h-4 w-4" />
        )}
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{cat.name}</p>
        <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <span>{cat.is_income ? "Income" : "Expense"}</span>
          <span>&middot;</span>
          {cat.is_default ? (
            <span>Built-in</span>
          ) : (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-primary-soft px-1.5 py-0.5 text-[10px] font-semibold text-primary">
              <Sparkles className="h-2.5 w-2.5" />
              Custom
            </span>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {!cat.is_default && (
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              aria-label={`Edit ${cat.name}`}
              title="Edit category"
              onClick={() => openEdit(cat)}
              className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label={`Delete ${cat.name}`}
              title="Delete category"
              onClick={() => setPendingDelete({ id: cat.id, name: cat.name })}
              className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-danger-soft hover:text-danger"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <button
          type="button"
          role="switch"
          aria-checked={cat.is_enabled}
          aria-label={`Toggle ${cat.name}`}
          onClick={() => handleToggle(cat.id, !cat.is_enabled)}
          className={cn(
            "relative h-5 w-9 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            cat.is_enabled ? "bg-primary" : "bg-muted-foreground/30",
          )}
        >
          <span
            className={cn(
              "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform",
              cat.is_enabled ? "left-[18px]" : "left-0.5",
            )}
          />
        </button>
      </div>
    </div>
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          closeForm();
          setSearch("");
        }
        onOpenChange(next);
      }}
    >
      <DialogContent className="flex max-h-[88dvh] w-[calc(100%-1.5rem)] flex-col rounded-2xl p-0 sm:max-w-xl">
        <DialogHeader className="border-b border-border px-4 pt-4 pb-3.5 text-left sm:px-5 sm:pt-5 sm:pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:pr-7">
            <div className="flex min-w-0 items-center gap-3 pr-7 sm:pr-0">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
                <Tags className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <DialogTitle className="truncate text-base font-bold">Category Manager</DialogTitle>
                <DialogDescription className="truncate text-xs">
                  {stats.enabled} of {stats.total} enabled ({stats.percent}%)
                </DialogDescription>
              </div>
            </div>

            {!formVisible && (
              <Button
                size="sm"
                onClick={openNew}
                className="w-full shrink-0 gap-1.5 rounded-full px-3.5 sm:w-auto"
              >
                <Plus className="h-3.5 w-3.5" />
                New Category
              </Button>
            )}
          </div>

          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${stats.percent}%` }}
            />
          </div>
        </DialogHeader>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-5 pt-4 pb-5">
          <div className="mb-3 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-1 rounded-xl bg-muted p-1">
              {tabs.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTab(t.key)}
                  className={cn(
                    "flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all sm:flex-initial",
                    tab === t.key
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {t.label}
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[10px]",
                      tab === t.key
                        ? "bg-primary-soft text-primary"
                        : "bg-muted-foreground/10 text-muted-foreground",
                    )}
                  >
                    {t.count}
                  </span>
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search categories..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-9 w-full rounded-xl border border-border bg-card pl-9 pr-8 text-xs outline-none transition-shadow focus:ring-2 focus:ring-ring/40 sm:w-52"
              />
              {search && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {formVisible && (
            <form
              onSubmit={handleSubmit}
              className="mb-3.5 space-y-3 rounded-2xl border border-primary/25 bg-primary/[0.04] p-3.5"
            >
              <div className="flex items-center justify-between">
                <Label className="text-xs font-bold text-primary">
                  {editingId ? "Edit Category" : "Create New Category"}
                </Label>
                {!editingId && (
                  <div className="flex rounded-lg bg-muted p-0.5">
                    {["expense", "income"].map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setFormType(t)}
                        className={cn(
                          "flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold capitalize transition-all",
                          formType === t
                            ? t === "income"
                              ? "bg-success text-success-foreground shadow-sm"
                              : "bg-danger text-danger-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {t === "income" ? (
                          <ArrowDownLeft className="h-3 w-3" />
                        ) : (
                          <ArrowUpRight className="h-3 w-3" />
                        )}
                        {t}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Freelance, Groceries, Rent..."
                  autoFocus
                  className="h-9 flex-1 bg-card text-sm"
                />
                <div className="flex gap-1.5">
                  <Button
                    type="submit"
                    size="sm"
                    disabled={saving || !formName.trim()}
                    className="h-9 flex-1 gap-1.5 px-4 text-xs sm:flex-initial"
                  >
                    {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    {editingId ? "Save Changes" : "Add Category"}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-9 px-3 text-xs"
                    onClick={closeForm}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </form>
          )}

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border px-6 py-12 text-center">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-muted text-muted-foreground">
                  <Tags className="h-5 w-5" />
                </span>
                <p className="mt-3 text-sm font-semibold">No categories found</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {search
                    ? `No match for "${search}". Try a different keyword.`
                    : "Create a custom category to organize your transactions."}
                </p>
                {search ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSearch("")}
                    className="mt-3 h-8 text-xs"
                  >
                    Clear search
                  </Button>
                ) : (
                  <Button size="sm" onClick={openNew} className="mt-3 h-8 gap-1.5 text-xs">
                    <Plus className="h-3.5 w-3.5" />
                    Add Category
                  </Button>
                )}
              </div>
            ) : (
              <>
                {customList.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="px-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      Custom ({customList.length})
                    </p>
                    <div className="space-y-1.5">{customList.map(renderCategoryRow)}</div>
                  </div>
                )}

                {defaultList.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="px-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      Default ({defaultList.length})
                    </p>
                    <div className="space-y-1.5">{defaultList.map(renderCategoryRow)}</div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </DialogContent>

      <AlertDialog open={!!pendingDelete} onOpenChange={(v) => !v && setPendingDelete(null)}>
        <AlertDialogContent className="rounded-2xl sm:max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete &ldquo;{pendingDelete?.name}&rdquo;?</AlertDialogTitle>
            <AlertDialogDescription>
              This custom category will be permanently removed. Existing transactions using it will
              not be deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Category
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  );
}
