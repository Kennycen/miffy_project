import type { Legend } from '@/lib/sprites/palette';

/**
 * Pip's colors. Same legend chars as the bunny's LEGEND (so the parser, renderer and tests are shared),
 * different hex values. At most 8 of them in any one animation.
 */
export const HAMSTER_LEGEND = {
  '.': null,
  o: '#3E2A20', // outline + eyes (dark cocoa, 1px on the silhouette only)
  e: '#7A5040', // face details: glasses frame, mouth, seed shell
  f: '#D9A066', // fur (caramel)
  h: '#B98048', // fur shade (right/bottom, light from top-left)
  s: '#FFF3DC', // cream belly + muzzle, book pages, seed stripes
  d: '#EBD5AE', // cream shade
  g: '#7FB069', // leaves (unused by Pip for now; kept so the legend matches)
  c: '#FF9E2C', // little orange book
  n: '#E8768A', // rosy: cheeks, nose, ear insides, feet, heart
} as const satisfies Legend;
