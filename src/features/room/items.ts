import type { RoomSpriteId } from './sprites';

/**
 * Shop catalog. Every item has one fixed slot in the room (the grid is fixed so the
 * scene always looks tidy): `x` = % from the left edge, `y` = px from the bottom,
 * `layer` decides draw order (rug under Mochi, everything else around her).
 */
export interface RoomItem {
  id: string;
  name: string;
  price: number;
  sprite: RoomSpriteId;
  slot: { x: number; y: number };
  layer: 'back' | 'floor' | 'under';
}

export const ROOM_ITEMS: RoomItem[] = [
  { id: 'plant', name: 'Leafy plant', price: 3, sprite: 'plant', slot: { x: 70, y: 40 }, layer: 'floor' },
  { id: 'poster', name: 'Meadow poster', price: 4, sprite: 'poster', slot: { x: 86, y: 128 }, layer: 'back' },
  { id: 'lamp', name: 'Floor lamp', price: 5, sprite: 'lamp', slot: { x: 85, y: 40 }, layer: 'floor' },
  { id: 'rug', name: 'Striped rug', price: 6, sprite: 'rug', slot: { x: 50, y: 22 }, layer: 'under' },
  { id: 'window', name: 'Window', price: 8, sprite: 'window-day', slot: { x: 4, y: 140 }, layer: 'back' },
  { id: 'cat', name: 'Sleepy cat', price: 10, sprite: 'cat', slot: { x: 28, y: 40 }, layer: 'floor' },
  { id: 'bookshelf', name: 'Bookshelf', price: 12, sprite: 'bookshelf', slot: { x: 2, y: 40 }, layer: 'floor' },
];

export const ITEM_BY_ID = new Map(ROOM_ITEMS.map((i) => [i.id, i]));

/** Stars earned per completed focus session, and the bonus for reaching the daily goal. */
export const STARS_PER_SESSION = 1;
export const STARS_DAILY_GOAL = 3;

/** The window shows day sky from 6:00 to 18:59 local time. */
export function windowSprite(hour: number): RoomSpriteId {
  return hour >= 6 && hour < 19 ? 'window-day' : 'window-night';
}
