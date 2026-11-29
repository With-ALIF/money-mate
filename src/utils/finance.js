import dayjs from "dayjs";
/** Formatting + derived-data helpers. */
export function formatMoney(amount, currency = "৳", locale = "en-US") {
  const n = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Math.abs(amount));
  return `${amount < 0 ? "-" : ""}${currency}${n}`;
}
export const formatDate = (d, f = "DD MMM YYYY") => dayjs(d).format(f);
/** Live balance = opening + income - expense +/- transfers (including savings transfers). */
export function accountBalance(account, transactions, transfers, _savings = []) {
  let bal = account.openingBalance;
  for (const t of transactions) {
    if (t.accountId !== account.id) continue;
    bal += t.type === "income" ? t.amount : -t.amount;
  }
  for (const t of transfers) {
    if (t.fromAccountId === account.id) bal -= t.amount;
    if (t.toAccountId === account.id) bal += t.amount;
  }
  return bal;
}
export function sumBy(txs, type) {
  return txs.filter((t) => t.type === type).reduce((s, t) => s + t.amount, 0);
}
export function inRange(date, range) {
  const d = dayjs(date);
  const now = dayjs();
  switch (range) {
    case "today":
      return d.isSame(now, "day");
    case "yesterday":
      return d.isSame(now.subtract(1, "day"), "day");
    case "week":
      return (
        d.isSame(now, "week") || (d.isAfter(now.startOf("week")) && d.isBefore(now.endOf("week")))
      );
    case "month":
      return d.isSame(now, "month");
    case "year":
      return d.isSame(now, "year");
    default:
      return true;
  }
}
export function groupByCategory(txs) {
  const map = new Map();
  for (const t of txs) map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
  return [...map.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}
export function downloadFile(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
export function toCSV(rows) {
  if (!rows.length) return "";
  const headers = Object.keys(rows[0]);
  const escape = (v) => `"${String(v).replace(/"/g, '""')}"`;
  return [
    headers.join(","),
    ...rows.map((r) => headers.map((h) => escape(r[h] ?? "")).join(",")),
  ].join("\n");
}
