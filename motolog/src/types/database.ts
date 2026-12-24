export interface Vehicle {
  id: string;
  user_id: string;
  name: string;
  plate: string | null;
  current_km: number;
  created_at: string;
}

export interface ComponentItem {
  id: string;
  user_id: string;
  vehicle_id: string;
  name: string;
  interval_km: number | null;
  interval_days: number | null;
  last_service_km: number | null;
  last_service_date: string | null; // format: YYYY-MM-DD
  note: string | null;
  deleted_at: string | null;
  created_at: string;
}

export interface ServiceLog {
  id: string;
  user_id: string;
  component_id: string;
  km_at_service: number;
  date: string; // format: YYYY-MM-DD
  cost: number | null;
  note: string | null;
  created_at: string;
}

export type ReminderStatus = "safe" | "warning" | "overdue" | "log_only";

export interface ReminderCalculation {
  status: ReminderStatus;
  remainingKm: number | null;
  remainingDays: number | null;
  progressPercent: number; // 0 - 100 untuk panjang progress bar
  labelText: string; // Teks ringkas siap tampil di kartu
}