/** Mochi's palette: six colors + transparent. One legend char per pixel. */
export const LEGEND = {
  '.': null,
  o: '#4A3F55', // outline (soft purple-brown, never pure black)
  f: '#FFFFFF', // fur (white)
  s: '#E9E1EC', // shadow fur (soft lilac-grey)
  g: '#A8D5BA', // scarf (sage)
  c: '#F7B6C2', // cheeks (blush)
  n: '#E86A8A', // nose (berry)
} as const satisfies Record<string, string | null>;

export type Legend = Record<string, string | null>;
