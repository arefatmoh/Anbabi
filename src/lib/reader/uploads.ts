"use client";

/**
 * Books the reader uploads are kept in this browser's IndexedDB. Nothing is
 * sent to a server; files stay on the device that added them.
 */

export type UploadKind = "pdf" | "text";

export type UploadRecord = {
  id: string;
  title: string;
  fileName: string;
  kind: UploadKind;
  size: number;
  addedAt: string;
  data: Blob;
};

export type UploadSummary = Omit<UploadRecord, "data">;

export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;
export const ACCEPTED_UPLOADS = ".pdf,.txt,application/pdf,text/plain";

const DB_NAME = "anbabi-reader";
const STORE = "uploads";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("This browser cannot store books on the device."));
      return;
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE, { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Could not open device storage."));
  });
}

async function run<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await openDb();
  return new Promise<T>((resolve, reject) => {
    const transaction = db.transaction(STORE, mode);
    const request = action(transaction.objectStore(STORE));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Device storage failed."));
    transaction.oncomplete = () => db.close();
  });
}

export function uploadKindFor(file: File): UploadKind | null {
  const name = file.name.toLowerCase();
  if (file.type === "application/pdf" || name.endsWith(".pdf")) return "pdf";
  if (file.type === "text/plain" || name.endsWith(".txt")) return "text";
  return null;
}

export async function addUpload(file: File, title: string): Promise<UploadSummary> {
  const kind = uploadKindFor(file);
  if (!kind) throw new Error("Only PDF and plain-text (.txt) books can be opened for now.");
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("That file is larger than 50 MB.");

  const record: UploadRecord = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    title: title.trim() || file.name.replace(/\.[^.]+$/, ""),
    fileName: file.name,
    kind,
    size: file.size,
    addedAt: new Date().toISOString(),
    data: file,
  };
  await run("readwrite", (store) => store.put(record));
  const { data: _data, ...summary } = record;
  void _data;
  return summary;
}

export async function listUploads(): Promise<UploadSummary[]> {
  const records = await run<UploadRecord[]>("readonly", (store) => store.getAll());
  return records
    .map(({ data: _data, ...summary }) => {
      void _data;
      return summary;
    })
    .sort((a, b) => b.addedAt.localeCompare(a.addedAt));
}

export async function getUpload(id: string): Promise<UploadRecord | undefined> {
  return run<UploadRecord | undefined>("readonly", (store) => store.get(id));
}

export async function deleteUpload(id: string): Promise<void> {
  await run("readwrite", (store) => store.delete(id));
}

export function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
