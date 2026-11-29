import { create } from 'zustand';
import type { SurpriseKind } from './surprise';

/** Which surprise pop-up is showing (not persisted; a reload never re-opens one). */
interface SurpriseUi {
  open: SurpriseKind | null;
  show: (kind: SurpriseKind) => void;
  close: () => void;
}

export const useSurpriseStore = create<SurpriseUi>()((set) => ({
  open: null,
  show: (kind) => set({ open: kind }),
  close: () => set({ open: null }),
}));
