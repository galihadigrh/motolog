import { ComponentItem, ReminderCalculation, ReminderStatus } from "@/types/database";

const STATUS_PRIORITY: Record<ReminderStatus, number> = {
  log_only: 0,
  safe: 1,
  warning: 2,
  overdue: 3,
};

/** Mengambil tanggal hari ini di zona waktu WIB (YYYY-MM-DD) */
export function getTodayWIB(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/** Hitung selisih hari antara dua tanggal YYYY-MM-DD (target - base) */
function diffDays(targetDateStr: string, baseDateStr: string): number {
  const [ty, tm, td] = targetDateStr.split("-").map(Number);
  const [by, bm, bd] = baseDateStr.split("-").map(Number);
  const targetUtc = Date.UTC(ty, tm - 1, td);
  const baseUtc = Date.UTC(by, bm - 1, bd);
  return Math.round((targetUtc - baseUtc) / (1000 * 60 * 60 * 24));
}

/** Tambah sejumlah hari ke tanggal YYYY-MM-DD */
function addDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function calculateReminder(
  component: ComponentItem,
  currentKm: number,
  todayWIB: string = getTodayWIB()
): ReminderCalculation {
  const hasKmRule =
    component.interval_km !== null &&
    component.interval_km > 0 &&
    component.last_service_km !== null;

  const hasDayRule =
    component.interval_days !== null &&
    component.interval_days > 0 &&
    component.last_service_date !== null;

  if (!hasKmRule && !hasDayRule) {
    return {
      status: "log_only",
      remainingKm: null,
      remainingDays: null,
      progressPercent: 100,
      labelText: "Hanya mencatat riwayat servis",
    };
  }

  let remainingKm: number | null = null;
  let kmStatus: ReminderStatus = "log_only";
  let kmPercent = 100;

  if (hasKmRule && component.interval_km && component.last_service_km !== null) {
    const dueKm = component.last_service_km + component.interval_km;
    remainingKm = dueKm - currentKm;
    const ratio = remainingKm / component.interval_km;
    kmPercent = Math.max(0, Math.min(100, Math.round(ratio * 100)));

    if (remainingKm <= 0) kmStatus = "overdue";
    else if (ratio <= 0.3) kmStatus = "warning";
    else kmStatus = "safe";
  }

  let remainingDays: number | null = null;
  let dayStatus: ReminderStatus = "log_only";
  let dayPercent = 100;

  if (hasDayRule && component.interval_days && component.last_service_date) {
    const dueDate = addDays(component.last_service_date, component.interval_days);
    remainingDays = diffDays(dueDate, todayWIB);
    const ratio = remainingDays / component.interval_days;
    dayPercent = Math.max(0, Math.min(100, Math.round(ratio * 100)));

    if (remainingDays <= 0) dayStatus = "overdue";
    else if (remainingDays <= 30 || ratio <= 0.3) dayStatus = "warning";
    else dayStatus = "safe";
  }

  // Ambil kondisi paling kritis
  const status =
    STATUS_PRIORITY[kmStatus] >= STATUS_PRIORITY[dayStatus] ? kmStatus : dayStatus;

  // Progress bar mengikuti sisa paling kecil
  const progressPercent =
    hasKmRule && hasDayRule
      ? Math.min(kmPercent, dayPercent)
      : hasKmRule
      ? kmPercent
      : dayPercent;

  // Susun teks ringkas
  const parts: string[] = [];
  if (remainingKm !== null) {
    parts.push(
      remainingKm === 0 ? "Saatnya servis" : remainingKm < 0
        ? `Lewat ${Math.abs(remainingKm).toLocaleString("id-ID")} km`
        : `Sisa ${remainingKm.toLocaleString("id-ID")} km`
    );
  }
  if (remainingDays !== null) {
    parts.push(
      remainingDays === 0 ? "Jatuh tempo hari ini" : remainingDays < 0
        ? `Lewat ${Math.abs(remainingDays)} hari`
        : `${remainingDays} hari lagi`
    );
  }

  return {
    status,
    remainingKm,
    remainingDays,
    progressPercent,
    labelText: parts.join(" · "),
  };
}
