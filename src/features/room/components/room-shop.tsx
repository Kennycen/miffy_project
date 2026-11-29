'use client';

import { PixelButton } from '@/components/ui/pixel-button';
import { PixelModal } from '@/components/ui/pixel-modal';
import { SpriteCanvas } from '@/features/mascot/components/sprite-canvas';
import { ROOM_ITEMS } from '../items';
import { ROOM_LEGEND, ROOM_SPRITES } from '../sprites';
import { useRoomStore } from '../store';

export function RoomShop({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { stars, owned, placed, buy, togglePlaced } = useRoomStore();
  return (
    <PixelModal open={open} onClose={onClose} title="decorate">
      <p className="mb-4">
        You have <strong>{stars} ★</strong>. Each finished focus session earns a star, and reaching your daily goal
        earns 3 more.
      </p>
      <ul className="grid gap-4 sm:grid-cols-2">
        {ROOM_ITEMS.map((item) => {
          const has = owned.includes(item.id);
          const isPlaced = placed.some((p) => p.itemId === item.id);
          return (
            <li key={item.id} className="pixel-border-sm flex items-center gap-3 bg-paper-2 p-3">
              <div className="grid h-16 w-20 shrink-0 place-items-center">
                <SpriteCanvas
                  frame={ROOM_SPRITES[item.sprite]}
                  legend={ROOM_LEGEND}
                  scale={item.id === 'rug' ? 2 : 3}
                />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <span>{item.name}</span>
                {has ? (
                  <PixelButton size="sm" aria-pressed={isPlaced} onClick={() => togglePlaced(item.id)}>
                    {isPlaced ? 'Put away' : 'Place in room'}
                  </PixelButton>
                ) : (
                  <PixelButton
                    size="sm"
                    variant="primary"
                    disabled={stars < item.price}
                    onClick={() => buy(item.id)}
                    aria-label={`Buy ${item.name} for ${item.price} stars`}
                  >
                    Buy for {item.price} ★
                  </PixelButton>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </PixelModal>
  );
}
