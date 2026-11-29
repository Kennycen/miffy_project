/**
 * Hand-drawn 6x9 pixel numerals with 2px strokes. Curves (2, 3, 5, 6, 8, 9, 0) are
 * built from stepped corners so they stay legible at any integer size.
 */
const GLYPHS: Record<string, readonly string[]> = {
  '0': ['.####.', '##..##', '##..##', '##..##', '##..##', '##..##', '##..##', '##..##', '.####.'],
  '1': ['..##..', '.###..', '####..', '..##..', '..##..', '..##..', '..##..', '..##..', '######'],
  '2': ['.####.', '##..##', '....##', '....##', '...##.', '..##..', '.##...', '##....', '######'],
  '3': ['.####.', '##..##', '....##', '....##', '..###.', '....##', '....##', '##..##', '.####.'],
  '4': ['...##.', '..###.', '.####.', '##.##.', '##.##.', '######', '...##.', '...##.', '...##.'],
  '5': ['######', '##....', '##....', '#####.', '....##', '....##', '....##', '##..##', '.####.'],
  '6': ['..###.', '.##...', '##....', '#####.', '##..##', '##..##', '##..##', '##..##', '.####.'],
  '7': ['######', '....##', '....##', '...##.', '...##.', '..##..', '..##..', '..##..', '..##..'],
  '8': ['.####.', '##..##', '##..##', '##..##', '.####.', '##..##', '##..##', '##..##', '.####.'],
  '9': ['.####.', '##..##', '##..##', '##..##', '.#####', '....##', '....##', '...##.', '.###..'],
  ':': ['..', '..', '##', '##', '..', '..', '##', '##', '..'],
};
const HEIGHT = 9;
const GAP = 2; // wide enough that the 1-cell drop shadow never touches the next digit

function layout(text: string) {
  const rects: { x: number; y: number; w: number }[] = [];
  let x = 0;
  for (const ch of text) {
    const glyph = GLYPHS[ch];
    if (!glyph) continue;
    glyph.forEach((row, y) => {
      let i = 0;
      while (i < row.length) {
        if (row[i] !== '#') {
          i++;
          continue;
        }
        let w = 1;
        while (row[i + w] === '#') w++;
        rects.push({ x: x + i, y, w });
        i += w;
      }
    });
    x += glyph[0].length + GAP;
  }
  return { rects, width: Math.max(0, x - GAP) };
}

/**
 * Renders digits and colons. `cell` is the CSS px size of one pixel (integer).
 * A 1-cell drop shadow in the theme shadow color gives the numbers a little depth.
 */
export function PixelDigits({
  value,
  cell = 10,
  className = '',
  shadow = true,
}: {
  value: string;
  cell?: number;
  className?: string;
  shadow?: boolean;
}) {
  const { rects, width } = layout(value);
  const s = Math.max(1, Math.round(cell));
  const w = width + (shadow ? 1 : 0);
  const h = HEIGHT + (shadow ? 1 : 0);
  return (
    <svg
      width={w * s}
      height={h * s}
      viewBox={`0 0 ${w} ${h}`}
      shapeRendering="crispEdges"
      aria-hidden
      className={`block ${className}`}
    >
      {shadow && (
        <g fill="var(--shadow)" transform="translate(1 1)">
          {rects.map((r, i) => (
            <rect key={i} x={r.x} y={r.y} width={r.w} height={1} />
          ))}
        </g>
      )}
      <g fill="currentColor">
        {rects.map((r, i) => (
          <rect key={i} x={r.x} y={r.y} width={r.w} height={1} />
        ))}
      </g>
    </svg>
  );
}
