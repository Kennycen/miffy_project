/** Miffy's palette: nine colors + transparent. One legend char per pixel. */
export const LEGEND = {
  '.': null,
  o: '#4A3040', // outline (soft deep plum-brown, 1px on the silhouette only)
  e: '#7A5266', // face (eyes + mouth, softer than the outline so the face reads on its own)
  f: '#FFFFFF', // fur (white)
  h: '#E9E2EE', // fur shade (one darker tone on the right/bottom, light from top-left)
  s: '#3D5CAD', // dress (Miffy blue, like the reference photo)
  d: '#2E4585', // dress shade (right/bottom)
  g: '#7FB069', // leaves (plant green, strawberry top)
  c: '#FF9E2C', // book / flower accent (warm orange)
  n: '#C2334B', // heart / strawberry (red)
} as const satisfies Record<string, string | null>;

export type Legend = Record<string, string | null>;
