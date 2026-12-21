import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { HistoryItem, SnippetItem } from '../types';

interface DevVaultDB extends DBSchema {
  snippets: {
    key: string;
    value: SnippetItem;
    indexes: { 'by-updated': number };
  };
  history: {
    key: string;
    value: HistoryItem;
    indexes: { 'by-timestamp': number };
  };
}

const DB_NAME = 'devvault-db';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<DevVaultDB>> | null = null;

function getDB(): Promise<IDBPDatabase<DevVaultDB>> {
  if (!dbPromise) {
    dbPromise = openDB<DevVaultDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('snippets')) {
          const store = db.createObjectStore('snippets', { keyPath: 'id' });
          store.createIndex('by-updated', 'updatedAt');
        }
        if (!db.objectStoreNames.contains('history')) {
          const store = db.createObjectStore('history', { keyPath: 'id' });
          store.createIndex('by-timestamp', 'timestamp');
        }
      },
    });
  }
  return dbPromise;
}

const DEFAULT_SNIPPETS: SnippetItem[] = [
  {
    id: 'starter-api-response',
    title: 'Sample REST API Payload',
    language: 'json',
    category: 'API',
    toolId: 'json-formatter',
    content: JSON.stringify(
      {
        status: 'ok',
        requestId: 'req_9f8a7c12',
        data: {
          service: 'devvault-edge',
          region: 'ap-southeast-1',
          latencyMs: 14,
          features: ['json', 'crypto', 'diff'],
        },
      },
      null,
      2
    ),
    createdAt: Date.now() - 86400000 * 3,
    updatedAt: Date.now() - 86400000 * 3,
  },
  {
    id: 'starter-nginx-headers',
    title: 'Security Headers Snippet',
    language: 'text',
    category: 'DevOps',
    content: `add_header X-Content-Type-Options "nosniff" always;\nadd_header X-Frame-Options "DENY" always;\nadd_header Referrer-Policy "strict-origin-when-cross-origin" always;\nadd_header Content-Security-Policy "default-src 'self';" always;`,
    createdAt: Date.now() - 86400000,
    updatedAt: Date.now() - 86400000,
  },
];

export async function listSnippets(): Promise<SnippetItem[]> {
  try {
    const db = await getDB();
    const all = await db.getAllFromIndex('snippets', 'by-updated');
    if (all.length === 0) {
      for (const s of DEFAULT_SNIPPETS) {
        await db.put('snippets', s);
      }
      return [...DEFAULT_SNIPPETS].reverse();
    }
    return all.reverse();
  } catch {
    return DEFAULT_SNIPPETS;
  }
}

export async function upsertSnippet(snippet: SnippetItem): Promise<void> {
  const db = await getDB();
  await db.put('snippets', snippet);
}

export async function removeSnippet(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('snippets', id);
}

export async function replaceAllSnippets(items: SnippetItem[]): Promise<void> {
  const db = await getDB();
  const tx = db.transaction('snippets', 'readwrite');
  await tx.store.clear();
  for (const item of items) {
    await tx.store.put(item);
  }
  await tx.done;
}

export async function listHistory(limit = 60): Promise<HistoryItem[]> {
  try {
    const db = await getDB();
    const all = await db.getAllFromIndex('history', 'by-timestamp');
    return all.reverse().slice(0, limit);
  } catch {
    return [];
  }
}

export async function addHistoryEntry(entry: Omit<HistoryItem, 'id' | 'timestamp'>): Promise<void> {
  try {
    const db = await getDB();
    const record: HistoryItem = {
      ...entry,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      timestamp: Date.now(),
    };
    await db.put('history', record);

    // Keep latest 100 entries
    const keys = await db.getAllKeysFromIndex('history', 'by-timestamp');
    if (keys.length > 100) {
      const toDelete = keys.slice(0, keys.length - 100);
      const tx = db.transaction('history', 'readwrite');
      for (const k of toDelete) {
        await tx.store.delete(k);
      }
      await tx.done;
    }
  } catch {
    // Non-fatal
  }
}

export async function removeHistoryEntry(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('history', id);
}

export async function clearHistoryDB(): Promise<void> {
  const db = await getDB();
  await db.clear('history');
}

export async function clearAllDB(): Promise<void> {
  const db = await getDB();
  await db.clear('snippets');
  await db.clear('history');
}
