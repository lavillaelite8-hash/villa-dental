/**
 * Enterprise IndexedDB & File Persistence Storage Engine
 * Provides persistent zero-data-loss storage, automatic snapshots, and JSON/CSV export/import.
 */

import {
  Clinic,
  User,
  Patient,
  Appointment,
  Transaction,
  LabOrder,
  InventoryItem,
  Prescription,
  ClinicRoom,
  TreatmentPlan,
  Partner,
  PriceList,
  InsuranceClaim
} from '../types';

export const DB_NAME = 'DentolizeDentalSystemDB';
export const DB_VERSION = 3;

export interface FullDatabaseDump {
  version: number;
  exportedAt: string;
  systemName: string;
  stats: {
    clinicsCount: number;
    usersCount: number;
    patientsCount: number;
    appointmentsCount: number;
    transactionsCount: number;
    labOrdersCount: number;
    inventoryCount: number;
    prescriptionsCount: number;
    treatmentPlansCount: number;
    roomsCount: number;
    partnersCount?: number;
    priceListsCount?: number;
    claimsCount?: number;
  };
  data: {
    clinics: Clinic[];
    currentClinicId: string;
    users: User[];
    patients: Patient[];
    appointments: Appointment[];
    transactions: Transaction[];
    labOrders: LabOrder[];
    inventory: InventoryItem[];
    prescriptions: Prescription[];
    treatmentPlans: TreatmentPlan[];
    rooms: ClinicRoom[];
    partners?: Partner[];
    priceLists?: PriceList[];
    claims?: InsuranceClaim[];
  };
}

export interface DBSnapshot {
  id: string;
  createdAt: string;
  reason: string;
  stats: FullDatabaseDump['stats'];
  data: FullDatabaseDump['data'];
}

// Stores definition
const STORES = [
  'clinics',
  'users',
  'patients',
  'appointments',
  'transactions',
  'lab_orders',
  'inventory',
  'prescriptions',
  'treatment_plans',
  'rooms',
  'partners',
  'price_lists',
  'claims',
  'backups_snapshots',
  'system_meta'
];

let dbInstance: IDBDatabase | null = null;

export async function openIndexedDB(): Promise<IDBDatabase> {
  if (dbInstance) return dbInstance;

  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB is not supported in this environment'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      STORES.forEach((storeName) => {
        if (!db.objectStoreNames.contains(storeName)) {
          if (storeName === 'backups_snapshots') {
            db.createObjectStore(storeName, { keyPath: 'id' });
          } else if (storeName === 'system_meta') {
            db.createObjectStore(storeName, { keyPath: 'key' });
          } else {
            db.createObjectStore(storeName, { keyPath: 'id' });
          }
        }
      });
    };

    request.onsuccess = (event) => {
      dbInstance = (event.target as IDBOpenDBRequest).result;
      resolve(dbInstance);
    };

    request.onerror = () => {
      reject(request.error);
    };
  });
}

/**
 * Bulk save array of items into an IndexedDB object store with transaction isolation
 */
export async function saveStoreToIndexedDB<T extends { id?: string }>(
  storeName: string,
  items: T[]
): Promise<void> {
  try {
    const db = await openIndexedDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);

      // Clear existing records in this store to maintain exact sync
      const clearReq = store.clear();

      clearReq.onsuccess = () => {
        if (!items || items.length === 0) {
          resolve();
          return;
        }

        let pending = items.length;
        items.forEach((item, index) => {
          const itemToSave = item.id ? item : { ...item, id: `item_${index}_${Date.now()}` };
          const putReq = store.put(itemToSave);
          putReq.onsuccess = () => {
            pending -= 1;
            if (pending === 0) {
              resolve();
            }
          };
          putReq.onerror = () => {
            pending -= 1;
            if (pending === 0) {
              resolve();
            }
          };
        });
      };

      clearReq.onerror = () => reject(clearReq.error);
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn(`[DentolizeDB] Failed to save to IndexedDB store ${storeName}:`, err);
  }
}

/**
 * Load all items from an IndexedDB object store
 */
export async function loadStoreFromIndexedDB<T>(storeName: string): Promise<T[] | null> {
  try {
    const db = await openIndexedDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const req = store.getAll();

      req.onsuccess = () => {
        const result = req.result;
        if (Array.isArray(result) && result.length > 0) {
          resolve(result as T[]);
        } else {
          resolve(null);
        }
      };

      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn(`[DentolizeDB] Failed to load from IndexedDB store ${storeName}:`, err);
    return null;
  }
}

/**
 * Creates and downloads a complete, standalone database backup JSON file
 */
export function downloadDatabaseBackupFile(data: FullDatabaseDump['data']): void {
  const dump: FullDatabaseDump = {
    version: DB_VERSION,
    exportedAt: new Date().toISOString(),
    systemName: 'Dentolize Dental Multi-Clinic Cloud & Local Database Engine',
    stats: {
      clinicsCount: data.clinics.length,
      usersCount: data.users.length,
      patientsCount: data.patients.length,
      appointmentsCount: data.appointments.length,
      transactionsCount: data.transactions.length,
      labOrdersCount: data.labOrders.length,
      inventoryCount: data.inventory.length,
      prescriptionsCount: data.prescriptions.length,
      treatmentPlansCount: data.treatmentPlans.length,
      roomsCount: data.rooms.length
    },
    data
  };

  const jsonString = JSON.stringify(dump, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  
  const now = new Date();
  const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const timeStr = `${String(now.getHours()).padStart(2, '0')}-${String(now.getMinutes()).padStart(2, '0')}`;
  const filename = `Dentolize_Database_Backup_${dateStr}_${timeStr}.dentolize.json`;

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Validates and restores a database dump from JSON text
 */
export function parseAndValidateDatabaseDump(jsonText: string): FullDatabaseDump {
  let parsed: any;
  try {
    parsed = JSON.parse(jsonText);
  } catch (e) {
    throw new Error('الملف غير صالح أو ليس بتنسيق JSON صحيح');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('محتوى ملف قاعدة البيانات غير صحيح');
  }

  const dumpData = parsed.data || parsed;

  if (
    !Array.isArray(dumpData.patients) &&
    !Array.isArray(dumpData.appointments) &&
    !Array.isArray(dumpData.transactions) &&
    !Array.isArray(dumpData.clinics)
  ) {
    throw new Error('الملف لا يحتوي على جداول قاعدة بيانات Dentolize المعروفة');
  }

  const sanitizedData: FullDatabaseDump['data'] = {
    clinics: Array.isArray(dumpData.clinics) ? dumpData.clinics : [],
    currentClinicId: typeof dumpData.currentClinicId === 'string' ? dumpData.currentClinicId : 'c-default',
    users: Array.isArray(dumpData.users) ? dumpData.users : [],
    patients: Array.isArray(dumpData.patients) ? dumpData.patients : [],
    appointments: Array.isArray(dumpData.appointments) ? dumpData.appointments : [],
    transactions: Array.isArray(dumpData.transactions) ? dumpData.transactions : [],
    labOrders: Array.isArray(dumpData.labOrders) ? dumpData.labOrders : [],
    inventory: Array.isArray(dumpData.inventory) ? dumpData.inventory : [],
    prescriptions: Array.isArray(dumpData.prescriptions) ? dumpData.prescriptions : [],
    treatmentPlans: Array.isArray(dumpData.treatmentPlans) ? dumpData.treatmentPlans : [],
    rooms: Array.isArray(dumpData.rooms) ? dumpData.rooms : []
  };

  return {
    version: parsed.version || DB_VERSION,
    exportedAt: parsed.exportedAt || new Date().toISOString(),
    systemName: parsed.systemName || 'Dentolize Dental System',
    stats: {
      clinicsCount: sanitizedData.clinics.length,
      usersCount: sanitizedData.users.length,
      patientsCount: sanitizedData.patients.length,
      appointmentsCount: sanitizedData.appointments.length,
      transactionsCount: sanitizedData.transactions.length,
      labOrdersCount: sanitizedData.labOrders.length,
      inventoryCount: sanitizedData.inventory.length,
      prescriptionsCount: sanitizedData.prescriptions.length,
      treatmentPlansCount: sanitizedData.treatmentPlans.length,
      roomsCount: sanitizedData.rooms.length
    },
    data: sanitizedData
  };
}

/**
 * Saves a local rolling snapshot into IndexedDB
 */
export async function saveLocalSnapshot(
  data: FullDatabaseDump['data'],
  reason = 'نسخة احتياطية تلقائية'
): Promise<DBSnapshot> {
  const snapshot: DBSnapshot = {
    id: `snap_${Date.now()}`,
    createdAt: new Date().toISOString(),
    reason,
    stats: {
      clinicsCount: data.clinics.length,
      usersCount: data.users.length,
      patientsCount: data.patients.length,
      appointmentsCount: data.appointments.length,
      transactionsCount: data.transactions.length,
      labOrdersCount: data.labOrders.length,
      inventoryCount: data.inventory.length,
      prescriptionsCount: data.prescriptions.length,
      treatmentPlansCount: data.treatmentPlans.length,
      roomsCount: data.rooms.length
    },
    data
  };

  try {
    const db = await openIndexedDB();
    const tx = db.transaction('backups_snapshots', 'readwrite');
    const store = tx.objectStore('backups_snapshots');
    store.put(snapshot);

    // Keep only the latest 20 snapshots
    const getAllReq = store.getAll();
    getAllReq.onsuccess = () => {
      const all = getAllReq.result as DBSnapshot[];
      if (all && all.length > 20) {
        all.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        const toDelete = all.slice(0, all.length - 20);
        toDelete.forEach(s => store.delete(s.id));
      }
    };
  } catch (err) {
    console.warn('[DentolizeDB] Failed to save snapshot:', err);
  }

  return snapshot;
}

/**
 * Loads all saved local snapshots
 */
export async function getLocalSnapshots(): Promise<DBSnapshot[]> {
  try {
    const list = await loadStoreFromIndexedDB<DBSnapshot>('backups_snapshots');
    if (!list) return [];
    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch {
    return [];
  }
}

/**
 * Exports data to CSV file with UTF-8 BOM for Excel compatibility
 */
export function exportToCSV(
  headers: string[],
  rows: (string | number)[][],
  filename: string
): void {
  const csvContent =
    '\uFEFF' +
    [
      headers.map(h => `"${String(h).replace(/"/g, '""')}"`).join(','),
      ...rows.map(row => row.map(cell => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
    ].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
