'use client';

import { SpriteCanvas } from '@/features/mascot/components/sprite-canvas';
import { ITEM_BY_ID, windowSprite, type RoomItem } from '../items';
import { ROOM_LEGEND, ROOM_SPRITES } from '../sprites';
import { useRoomStore } from '../store';

const SCALE = 3;

/** Draws placed decor for one layer at its fixed slot. */
export function RoomDecor({ layer, now }: { layer: RoomItem['layer']; now: number }) {
  const placed = useRoomStore((s) => s.placed);
  const hour = new Date(now).getHours();
  return (
    <>
      {placed.map((p) => {
        const item = ITEM_BY_ID.get(p.itemId);
        if (!item || item.layer !== layer) return null;
        const sprite = item.id === 'window' ? windowSprite(hour) : item.sprite;
        const centered = item.id === 'rug';
        return (
          <div
            key={p.itemId}
            className="absolute"
            style={{ left: `${p.x}%`, bottom: p.y, transform: centered ? 'translateX(-50%)' : undefined }}
          >
            <SpriteCanvas frame={ROOM_SPRITES[sprite]} legend={ROOM_LEGEND} scale={SCALE} label={item.name} />
          </div>
        );
      })}
    </>
  );
}
