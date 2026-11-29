import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { persistOptions } from '@/lib/storage/persist';
import { ITEM_BY_ID } from './items';
import { roomStateSchema, type RoomState } from './schema';

interface RoomActions {
  earn: (stars: number) => void;
  /** Spend stars (treats). Returns false and changes nothing if there aren't enough. */
  spend: (stars: number) => boolean;
  /** Spend stars on an item; it's placed in its slot right away. Returns false if not affordable. */
  buy: (itemId: string) => boolean;
  togglePlaced: (itemId: string) => void;
}

export type RoomStore = RoomState & RoomActions;

export const useRoomStore = create<RoomStore>()(
  persist(
    (set, get) => ({
      stars: 0,
      owned: [],
      placed: [],
      earn: (n) => set((s) => ({ stars: s.stars + Math.max(0, Math.floor(n)) })),
      spend: (n) => {
        const cost = Math.floor(n);
        if (cost <= 0 || get().stars < cost) return false;
        set((s) => ({ stars: s.stars - cost }));
        return true;
      },
      buy: (itemId) => {
        const item = ITEM_BY_ID.get(itemId);
        const s = get();
        if (!item || s.owned.includes(itemId) || s.stars < item.price) return false;
        set({
          stars: s.stars - item.price,
          owned: [...s.owned, itemId],
          placed: [...s.placed, { itemId, ...item.slot }],
        });
        return true;
      },
      togglePlaced: (itemId) =>
        set((s) => {
          const item = ITEM_BY_ID.get(itemId);
          if (!item || !s.owned.includes(itemId)) return s;
          const isPlaced = s.placed.some((p) => p.itemId === itemId);
          return {
            placed: isPlaced ? s.placed.filter((p) => p.itemId !== itemId) : [...s.placed, { itemId, ...item.slot }],
          };
        }),
    }),
    {
      ...persistOptions<RoomStore, RoomState>({
        name: 'miffy-room',
        version: 1,
        schema: roomStateSchema,
        partialize: ({ stars, owned, placed }) => ({ stars, owned, placed }),
      }),
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
