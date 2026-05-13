import { create } from "zustand";
import { fetchProducts, updateAssignment, uploadExcel } from "../lib/api";
import { extractFormatPrefixes } from "../lib/prefixExtractor";
import type { PageName, Product } from "../types";

interface WorkData {
  familia?: string;
  cat?: string;
}

interface AppStore {
  db: Product[];
  fileName: string;
  total: number;
  wData: Record<string, WorkData>;
  selFmts: string[];
  formatPrefixes: string[];
  page: PageName;
  theme: "dark" | "light";
  loading: boolean;
  loadFromServer: () => Promise<void>;
  upload: (file: File) => Promise<void>;
  setWData: (sku: string, field: "familia" | "cat", value: string) => Promise<void>;
  setSelFmts: (fmts: string[]) => void;
  clearSelFmts: () => void;
  setPage: (page: PageName) => void;
  toggleTheme: () => void;
}

export const useStore = create<AppStore>((set, get) => ({
  db: [],
  fileName: "",
  total: 0,
  wData: {},
  selFmts: [],
  formatPrefixes: [],
  page: "dashboard",
  theme: "dark",
  loading: false,
  loadFromServer: async () => {
    const data = await fetchProducts(1, 500);
    set({
      db: data.rows,
      total: data.total,
      fileName: data.fileName,
      formatPrefixes: data.formatPrefixes.length ? data.formatPrefixes : extractFormatPrefixes(data.rows)
    });
  },
  upload: async (file) => {
    set({ loading: true });
    try {
      await uploadExcel(file);
      await get().loadFromServer();
    } finally {
      set({ loading: false });
    }
  },
  setWData: async (sku, field, value) => {
    set((state) => ({
      wData: {
        ...state.wData,
        [sku]: { ...state.wData[sku], [field]: value }
      },
      db: state.db.map((row) =>
        row.sku === sku ? { ...row, [field === "familia" ? "familiaAsignada" : "catAsignada"]: value } : row
      )
    }));
    await updateAssignment(sku, field === "familia" ? { familiaAsignada: value } : { catAsignada: value });
  },
  setSelFmts: (fmts) => set({ selFmts: fmts }),
  clearSelFmts: () => set({ selFmts: [] }),
  setPage: (page) => set({ page }),
  toggleTheme: () => set((state) => ({ theme: state.theme === "dark" ? "light" : "dark" }))
}));
