// Hand-made pixel bitmaps for the underwater scene. All creatures face RIGHT.
// '.' = transparent; any other char is looked up in the sprite's colour map.

export interface Sprite {
  rows: string[]
  colors: Record<string, string>
}

const sp = (rows: string[], colors: Record<string, string>): Sprite => ({ rows, colors })

/* ------------------------------ day species ------------------------------ */

export const CLOWNFISH = sp(
  [
    '....kkkk......',
    '..kkoowwkk....',
    'kkkooowwookk..',
    'kooooowwooeok.',
    'kkkooowwookk..',
    '..kkoowwkk....',
    '....kkkk......',
  ],
  { k: '#2a1408', o: '#ff7a1a', w: '#ffffff', e: '#111111' },
)

export const YELLOW_TANG = sp(
  [
    '......kkkkkk......',
    '....kkyyyyyykk....',
    'kk.kyyyyyyyyyykk..',
    'kyykyyyyyyyyeyyk..',
    'kyykyyyyyyyyyyykk.',
    'kk.kyyyyyyyyyykk..',
    '....kkyyyyyykk....',
    '......kkkkkk......',
  ],
  { k: '#6b5a00', y: '#ffd91a', e: '#111111' },
)

export const BUTTERFLYFISH = sp(
  [
    '....kkkkkk......',
    '..kkwwyywwkk....',
    '.kwwwwyywwwkk...',
    'kkwwwwyywkwwkkk.',
    'kwwwwwyywkewwwwk',
    'kkwwwwyywkwwkkk.',
    '.kwwwwyywwwkk...',
    '..kkwwyywwkk....',
    '....kkkkkk......',
  ],
  { k: '#1d2433', w: '#f5f5ee', y: '#ffd21a', e: '#ffffff' },
)

export const SEA_TURTLE = sp(
  [
    '......kkkkkkkk.......',
    '....kkggdggdggkk.kkk.',
    '...kggdgggdgggdgkkssk',
    '..kggggdgggdgggggksek',
    '..kkkkkkkkkkkkkkkkssk',
    '.kssk.kkkkkkkk.kssk..',
    '.kssk..........kk....',
    '..kk.................',
  ],
  { k: '#10331d', g: '#3fae5a', d: '#2a7d44', s: '#a8d45e', e: '#111111' },
)

export const DOLPHIN = sp(
  [
    '...............kk...........',
    '..............kaak..........',
    '.............kaaaak.........',
    'kk.......kkkkaaaaaakkkk.....',
    '.kk...kkkaaaaaaaaaaaaaakk...',
    '..kkkkaaaaaaaaaaaaaaaaaakkk.',
    '...kkkaaaaaaaaaaaaaaaaeaakkk',
    '..kk..kkwwwwwwwwwwwwwwkkkkk.',
    '.kk.....kkwwwwwwwwwkkk......',
    'kk........kkkkkkkkk.........',
  ],
  { k: '#1f3a55', a: '#6f95b8', w: '#e6f0f7', e: '#0b1620' },
)

/* ----------------------------- night species ----------------------------- */

export const LANTERNFISH = sp(
  [
    '....kkkkk.....',
    '..kkbbbbbkk...',
    'kkkbgbgbgbbkk.',
    'kbbbbbbbbbbebk',
    'kkkbgbgbgbbkk.',
    '..kkbbbbbkk...',
    '....kkkkk.....',
  ],
  { k: '#050b1c', b: '#3b5b8f', g: '#7fffe8', e: '#c9f6ff' },
)

export const JELLYFISH = sp(
  [
    '....kkkkk....',
    '..kkjjjjjkk..',
    '.kjjhhjjjjjk.',
    'kjjhjjjjjjjjk',
    'kjjjjjjjjjjjk',
    'kkjkjkjkjkjkk',
    '.j.j.j.j.j.j.',
    '.j..j..j..j..',
    '..j.j...j.j..',
    '..j...j...j..',
    '.j....j....j.',
  ],
  { k: '#1a1442', j: '#a98bff', h: '#e3d9ff' },
)

export const OCTOPUS = sp(
  [
    '....kkkkkkkk....',
    '..kkppppppppkk..',
    '.kppppppppppppk.',
    'kppppppppppppppk',
    'kppwwkppppkwwppk',
    'kppwekppppkwepkk',
    'kpppppppppppppk.',
    '.kpppppppppppk..',
    '..kpkpppppkpk...',
    '.kppkppkppkppk..',
    'kpp.kpp.kpp.kpp.',
    'kp..kp..kp...kp.',
    '.kk.kk..kk...kk.',
  ],
  { k: '#2b0a1e', p: '#d6456f', w: '#ffffff', e: '#111111' },
)

export const MORAY_EEL = sp(
  [
    '..................kkkkk.....',
    '..kk.............kmmmmmk...',
    '.kmmkk...kkkkkkkkmmymmmmkk.',
    'kmmmmmkkkmmmmmmmmmmmmmmmeok',
    '.kkkmmmmmmmmmmmmmmymmmmmmmk',
    '...kkkkkkkkkkkkkkkkkkkkkkok',
  ],
  { k: '#1d2410', m: '#6b7a2e', y: '#d9c24a', e: '#fff3a0', o: '#552222' },
)

export const SQUID = sp(
  [
    '..kkk...............',
    '.kqqqkk.............',
    'kqqqqqqkkkkk........',
    'kqqqqqqqqqqqkkkk....',
    'kqqqqqqqqqqqqwekk...',
    'kqqqqqqqqqqqkkkkkkkk',
    'kqqqqqqqkkkkq.q.q.q.',
    '.kqqqkk......q.q.q..',
    '..kkk...............',
  ],
  { k: '#2a0a16', q: '#ff7a9c', w: '#ffffff', e: '#111111' },
)

/* -------------------------------- seabed -------------------------------- */

export const CRAB = sp(
  [
    'kk........kk',
    'kck......kck',
    '.kcckkkkcck.',
    '..kcecceck..',
    '..kccccccck.',
    '.k.k.k..k.k.',
    'k..k......k.',
  ],
  { k: '#4a1408', c: '#e8532b', e: '#ffffff' },
)

export const SCALLOP = sp(
  ['..kkkk..', '.kpqpqk.', 'kpqpqpqk', 'kqpqpqpk', '.kkkkkk.', '...kk...'],
  { k: '#7a4a3a', p: '#f9d2cc', q: '#e59a94' },
)

export const CONCH = sp(
  ['....kk..', '...kccsk', '..kcscck', '.kcccsck', 'kccsccck', '.kkkkkk.'],
  { k: '#6b4a2a', c: '#f3e3c2', s: '#d99a7a' },
)

export const STARFISH = sp(
  ['...kk...', '...oo...', 'kooooook', '.kooook.', '.koookk.', '.ko..ok.', '.k....k.'],
  { k: '#7a2a10', o: '#ff9a3c' },
)

/** Swaying seaweed: a wavy 2px stem with occasional leaves. */
export function makeKelp(height: number, dark: boolean): Sprite {
  const rows: string[] = []
  for (let y = 0; y < height; y++) {
    const cx = 3 + Math.round(Math.sin(y * 0.7) * 1.4)
    const cells = Array<string>(9).fill('.')
    cells[cx] = 'a'
    cells[cx + 1] = 'a'
    cells[cx + 2] = 'b'
    if (y % 5 === 2) {
      cells[cx - 1] = 'a'
      cells[cx + 3] = 'b'
    }
    rows.push(cells.join(''))
  }
  return sp(rows, dark ? { a: '#1f6b57', b: '#154a40' } : { a: '#35b565', b: '#1f8a4a' })
}
