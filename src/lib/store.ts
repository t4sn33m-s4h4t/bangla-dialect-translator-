// LocalStorage store for the standalone build.
// History, favourites, saved phrases and corrections live only in the
// visitor's own browser. To share them across devices, swap this for a
// database (see README: a Postgres `translations`, `phrases` and
// `corrections` table, with the same function names on the server).

export interface HistoryItem {
  id: string;
  input: string;
  output: string;
  from: string;
  to: string;
  bridge: string | null;
  confidence: string;
  favourite: boolean;
  createdAt: string;
}

export interface SavedPhrase {
  id: string;
  from: string;
  to: string;
  input: string;
  output: string;
  verified: boolean;
  createdAt: string;
}

export interface Correction {
  id: string;
  input: string;
  from: string;
  to: string;
  currentOutput: string;
  suggested: string;
  status: "pending" | "reviewed";
  createdAt: string;
}

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or unavailable — the app still works without saving.
  }
}

export const store = {
  history: {
    list: (): HistoryItem[] => read<HistoryItem[]>("bdt-history", []),
    add: (item: HistoryItem) => {
      const list = [item, ...read<HistoryItem[]>("bdt-history", [])].slice(0, 100);
      write("bdt-history", list);
      return list;
    },
    toggleFavourite: (id: string) => {
      const list = read<HistoryItem[]>("bdt-history", []).map((h) =>
        h.id === id ? { ...h, favourite: !h.favourite } : h
      );
      write("bdt-history", list);
      return list;
    },
    remove: (id: string) => {
      const list = read<HistoryItem[]>("bdt-history", []).filter((h) => h.id !== id);
      write("bdt-history", list);
      return list;
    },
  },
  phrases: {
    list: (): SavedPhrase[] => read<SavedPhrase[]>("bdt-phrases", []),
    add: (item: SavedPhrase) => {
      const list = [item, ...read<SavedPhrase[]>("bdt-phrases", [])];
      write("bdt-phrases", list);
      return list;
    },
    remove: (id: string) => {
      const list = read<SavedPhrase[]>("bdt-phrases", []).filter((p) => p.id !== id);
      write("bdt-phrases", list);
      return list;
    },
  },
  corrections: {
    list: (): Correction[] => read<Correction[]>("bdt-corrections", []),
    add: (item: Correction) => {
      const list = [item, ...read<Correction[]>("bdt-corrections", [])];
      write("bdt-corrections", list);
      return list;
    },
    setStatus: (id: string, status: "pending" | "reviewed") => {
      const list = read<Correction[]>("bdt-corrections", []).map((c) =>
        c.id === id ? { ...c, status } : c
      );
      write("bdt-corrections", list);
      return list;
    },
    remove: (id: string) => {
      const list = read<Correction[]>("bdt-corrections", []).filter((c) => c.id !== id);
      write("bdt-corrections", list);
      return list;
    },
  },
};

export function uid(): string {
  return Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
}
