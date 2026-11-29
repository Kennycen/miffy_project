// Cozy-room decor: original pixel art, one char per pixel (legend below).
// Authored by hand; rows are padded to a rectangle. Max 6 colors per item.

export const ROOM_LEGEND = {
  '.': null,
  o: '#4A3F55', // outline
  w: '#E2B48A', // light wood
  d: '#B98560', // dark wood
  l: '#9ED3AE', // leaf
  k: '#5E9E78', // dark leaf
  p: '#F7B6C2', // pink
  r: '#E86A8A', // berry
  y: '#FFE29A', // lamp yellow
  b: '#A9D4F5', // sky blue
  f: '#FFF6E5', // cream
  g: '#CFC6D9', // grey fur
  v: '#CDB8F0', // lavender
  n: '#2F2D55', // night navy
  s: '#FFFFFF', // white
} as const satisfies Record<string, string | null>;

export const ROOM_SPRITES = {
  plant: [
    '......kk......',
    '....kkllk.kk..',
    '...kllllkkllk.',
    '..kllkkllllk..',
    '.kllk.kllkk...',
    '.klk.kllk.kk..',
    '..k..kllkkllk.',
    '....kllkkllk..',
    '.....kkllkk...',
    '......kk......',
    '..oooooooooo..',
    '..owwwwwwwwo..',
    '...odddddddo..',
    '...owwwwwwwo..',
    '...owwwwwwwo..',
    '....ooooooo...',
  ],
  lamp: [
    '...oooooo...',
    '..oyyyyyyo..',
    '.oyyyyyyyyo.',
    'oyyyyyyyyyyo',
    'oooooooooooo',
    '.....oo.....',
    '.....od.....',
    '.....od.....',
    '.....od.....',
    '.....od.....',
    '.....od.....',
    '.....od.....',
    '.....od.....',
    '.....od.....',
    '...oooooo...',
    '..oddddddo..',
    '..oooooooo..',
  ],
  cat: [
    '.o...o..........',
    '.oo.oo..........',
    '.ogggo..........',
    'ogsgsgo.........',
    'ogggggo....oo...',
    'ogpgpgo...ogo...',
    '.ogggo....ogo...',
    '.oggggoooooggo..',
    '.oggggggggggo...',
    '.ogggggggggggo..',
    '.ogggggggggggo..',
    '..ooooooooooo...',
  ],
  bookshelf: [
    'oooooooooooooooo',
    'oddddddddddddddo',
    'odoooooooooooodo',
    'odorpobyorpobydo',
    'odorpobyorpobydo',
    'odorpobyorpobydo',
    'odoooooooooooodo',
    'oddddddddddddddo',
    'odoooooooooooodo',
    'odobyorpobyorpdo',
    'odobyorpobyorpdo',
    'odobyorpobyorpdo',
    'odoooooooooooodo',
    'oddddddddddddddo',
    'oooooooooooooooo',
    '.od..........do.',
    '.oo..........oo.',
  ],
  rug: [
    '..oooooooooooooooooooooooooooo..',
    '.oppppppppppppppppppppppppppppo.',
    'opprrppvvppprrpppvvppprrppvvpppo',
    'oppppppppppppppppppppppppppppppo',
    '.oppppppppppppppppppppppppppppo.',
    '..oooooooooooooooooooooooooooo..',
  ],
  poster: [
    'oooooooooooo',
    'offffffffffo',
    'offffyyffffo',
    'offfyyyyfffo',
    'offffyyffffo',
    'offffffffffo',
    'offlllfffffo',
    'oflllllffkfo',
    'olllllllkkko',
    'olllllllllko',
    'oooooooooooo',
  ],
  'window-day': [
    'ooooooooooooooooooo',
    'odddddddddddddddddo',
    'odbbbbbbbdbbbbbbbdo',
    'odbssbbbbdbbbbyybdo',
    'odsssssbbdbbbyyyydo',
    'odbbbbbbbdbbbbyybdo',
    'odbbbbbbbdbbbbbbbdo',
    'odddddddddddddddddo',
    'odbbbbbbbdbbbbbbbdo',
    'odbbbbbbbdbbbssbbdo',
    'odbbbbbbbdbbsssssdo',
    'odbbbbbbbdbbbbbbbdo',
    'odddddddddddddddddo',
    'ooooooooooooooooooo',
  ],
  'window-night': [
    'ooooooooooooooooooo',
    'odddddddddddddddddo',
    'odnnnnnnndnnnnnnndo',
    'odnnyynnndnnnnnsndo',
    'odnyynnnndnnnnnnndo',
    'odnyynnnndnsnnnnndo',
    'odnnyynnndnnnnnnndo',
    'odddddddddddddddddo',
    'odnnnnnsndnnnnnnndo',
    'odnnnnnnndnnnnsnndo',
    'odnsnnnnndnnnnnnndo',
    'odnnnnnnndnnnnnnndo',
    'odddddddddddddddddo',
    'ooooooooooooooooooo',
  ],
} as const;

export type RoomSpriteId = keyof typeof ROOM_SPRITES;
