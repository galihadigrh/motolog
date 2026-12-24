import { ComponentItem, ServiceLog, Vehicle } from "@/types/database";

interface ExportPayload {
  exportedAt: string;
  app: "MotoLog";
  vehicles: Vehicle[];
  components: ComponentItem[];
  serviceLogs: ServiceLog[];
}

export function downloadJsonBackup(payload: Omit<ExportPayload, "exportedAt" | "app">) {
  const data: ExportPayload = {
    app: "MotoLog",
    exportedAt: new Date().toISOString(),
    ...payload,
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const dateStamp = new Date().toISOString().slice(0, 10);

  const link = document.createElement("a");
  link.href = url;
  link.download = `motolog-backup-${dateStamp}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}